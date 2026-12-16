// frontend/src/lib/use-library.ts — État de la bibliothèque : filtres dans l'URL, liste paginée, mises à jour locales
"use client";
/*
 * Les filtres vivent dans l'URL (?q=&kind=&tag=…) : un lien copié ou un rechargement retombe
 * sur la même vue, et le bouton Précédent du navigateur annule un filtre.
 * La liste est chargée par pages de 24 (« Charger plus »). Après une création, une
 * modification ou une suppression, on corrige la liste en mémoire au lieu de tout recharger :
 * l'interface réagit tout de suite et les cartes s'animent à leur nouvelle place.
 */
import { useCallback, useEffect, useMemo, useReducer } from "react";
import {
  ApiError,
  listFinds,
  listTags,
  type Find,
  type FindQuery,
  type FindSort,
  type Platform,
  type TagCount,
} from "@/lib/api";
import type { Kind } from "@/lib/speed";

export const PAGE_SIZE = 24;

export type LibraryFilters = {
  q: string;
  kind: Kind | null;
  platform: Platform | null;
  favorite: boolean;
  tag: string | null;
  sort: FindSort;
};

const KINDS: Kind[] = ["sped_up", "slowed", "original", "unknown"];
const PLATFORMS: Platform[] = ["tiktok", "youtube", "instagram", "upload", "other"];
export const SORTS: { value: FindSort; label: string }[] = [
  { value: "-created_at", label: "Plus récentes" },
  { value: "created_at", label: "Plus anciennes" },
  { value: "title", label: "Titre (A → Z)" },
  { value: "artist", label: "Artiste (A → Z)" },
  { value: "-edit_speed", label: "Plus rapides" },
  { value: "edit_speed", label: "Plus lentes" },
];

/** Lit les filtres dans l'URL ; une valeur inconnue est ignorée (jamais d'erreur 422). */
export function filtersFromParams(params: URLSearchParams): LibraryFilters {
  const kind = params.get("kind") as Kind | null;
  const platform = params.get("platform") as Platform | null;
  const sort = params.get("sort") as FindSort | null;
  return {
    q: params.get("q") ?? "",
    kind: kind && KINDS.includes(kind) ? kind : null,
    platform: platform && PLATFORMS.includes(platform) ? platform : null,
    favorite: params.get("favorite") === "true",
    tag: params.get("tag") || null,
    sort: sort && SORTS.some((s) => s.value === sort) ? sort : "-created_at",
  };
}

/** Inverse de filtersFromParams : seules les valeurs utiles apparaissent dans l'URL. */
export function paramsFromFilters(filters: LibraryFilters): string {
  const params = new URLSearchParams();
  if (filters.q.trim()) params.set("q", filters.q.trim());
  if (filters.kind) params.set("kind", filters.kind);
  if (filters.platform) params.set("platform", filters.platform);
  if (filters.favorite) params.set("favorite", "true");
  if (filters.tag) params.set("tag", filters.tag);
  if (filters.sort !== "-created_at") params.set("sort", filters.sort);
  return params.toString();
}

function toQuery(filters: LibraryFilters, offset: number): FindQuery {
  return {
    q: filters.q.trim() || undefined,
    kind: filters.kind ?? undefined,
    platform: filters.platform ?? undefined,
    favorite: filters.favorite ? true : undefined,
    tag: filters.tag ?? undefined,
    sort: filters.sort,
    limit: PAGE_SIZE,
    offset,
  };
}

type State = {
  /** Clé des filtres pour lesquels `items` a été chargé (≠ clé courante = chargement en cours). */
  key: string | null;
  items: Find[];
  total: number;
  error: ApiError | null;
  loadingMore: boolean;
};

type Action =
  | { type: "loaded"; key: string; items: Find[]; total: number }
  | { type: "failed"; key: string; error: ApiError }
  | { type: "more-start" }
  | { type: "more-done"; items: Find[]; total: number }
  | { type: "more-failed"; error: ApiError }
  | { type: "retry" }
  | { type: "upsert"; find: Find; insert: boolean }
  | { type: "remove"; id: number };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "loaded":
      return {
        key: action.key,
        items: action.items,
        total: action.total,
        error: null,
        loadingMore: false,
      };
    case "failed":
      return { ...state, key: action.key, items: [], total: 0, error: action.error };
    case "more-start":
      return { ...state, loadingMore: true };
    case "more-done": {
      // Une trouvaille ajoutée entre-temps peut déjà être là : on évite les doublons
      const known = new Set(state.items.map((f) => f.id));
      const fresh = action.items.filter((f) => !known.has(f.id));
      return {
        ...state,
        items: [...state.items, ...fresh],
        total: action.total,
        loadingMore: false,
      };
    }
    case "more-failed":
      return { ...state, loadingMore: false, error: action.error };
    case "retry":
      // key à null : l'écran repasse en « chargement » le temps du nouvel essai
      return { ...state, key: null, error: null };
    case "upsert": {
      const exists = state.items.some((f) => f.id === action.find.id);
      if (exists) {
        return {
          ...state,
          items: state.items.map((f) => (f.id === action.find.id ? action.find : f)),
        };
      }
      if (!action.insert) return state;
      return { ...state, items: [action.find, ...state.items], total: state.total + 1 };
    }
    case "remove":
      if (!state.items.some((f) => f.id === action.id)) return state;
      return {
        ...state,
        items: state.items.filter((f) => f.id !== action.id),
        total: Math.max(0, state.total - 1),
      };
  }
}

export function useFindList(filters: LibraryFilters) {
  const key = paramsFromFilters(filters);
  const [state, dispatch] = useReducer(reducer, {
    key: null,
    items: [],
    total: 0,
    error: null,
    loadingMore: false,
  });
  const [attempt, bumpAttempt] = useReducer((n: number) => n + 1, 0);

  useEffect(() => {
    // AbortController : si l'on tape vite, la réponse d'une ancienne recherche ne peut pas
    // arriver après la nouvelle et l'écraser
    const controller = new AbortController();
    listFinds(toQuery(filtersFromParams(new URLSearchParams(key)), 0), controller.signal)
      .then((page) => dispatch({ type: "loaded", key, items: page.items, total: page.total }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        dispatch({
          type: "failed",
          key,
          error: error instanceof ApiError ? error : new ApiError("internal", String(error), 0),
        });
      });
    return () => controller.abort();
  }, [key, attempt]);

  const loadMore = useCallback(async () => {
    dispatch({ type: "more-start" });
    try {
      const page = await listFinds(
        toQuery(filtersFromParams(new URLSearchParams(key)), state.items.length),
      );
      dispatch({ type: "more-done", items: page.items, total: page.total });
    } catch (error) {
      dispatch({ type: "more-failed", error: error as ApiError });
    }
  }, [key, state.items.length]);

  const upsert = useCallback(
    (find: Find, insert = false) => dispatch({ type: "upsert", find, insert }),
    [],
  );
  const remove = useCallback((id: number) => dispatch({ type: "remove", id }), []);
  const retry = useCallback(() => {
    dispatch({ type: "retry" });
    bumpAttempt();
  }, []);

  return {
    items: state.items,
    total: state.total,
    loading: state.key !== key,
    error: state.key === key ? state.error : null,
    loadingMore: state.loadingMore,
    hasMore: state.items.length < state.total,
    loadMore,
    upsert,
    remove,
    retry,
  };
}

/** Au moins un filtre actif (le tri n'en est pas un) : sert à choisir le bon état vide. */
export function hasActiveFilters(filters: LibraryFilters): boolean {
  return Boolean(
    filters.q.trim() || filters.kind || filters.platform || filters.favorite || filters.tag,
  );
}

export const noFilters: Omit<LibraryFilters, "sort"> = {
  q: "",
  kind: null,
  platform: null,
  favorite: false,
  tag: null,
};

/** Une trouvaille correspond-elle encore aux filtres affichés ? (après une modification) */
export function matchesFilters(find: Find, filters: LibraryFilters): boolean {
  const q = filters.q.trim().toLowerCase();
  if (q && ![find.title, find.artist, find.note ?? ""].some((v) => v.toLowerCase().includes(q))) {
    return false;
  }
  if (filters.kind && find.kind !== filters.kind) return false;
  if (filters.platform && find.platform !== filters.platform) return false;
  if (filters.favorite && !find.favorite) return false;
  if (filters.tag && !(find.tags ?? []).includes(filters.tag)) return false;
  return true;
}

/** Tags existants (autocomplétion et filtre), rechargés à la demande après une modification. */
export function useTags() {
  const [state, dispatch] = useReducer(
    (_: { tags: TagCount[]; version: number }, next: { tags: TagCount[]; version: number }) => next,
    { tags: [], version: 0 },
  );
  const [version, bump] = useReducer((v: number) => v + 1, 0);

  useEffect(() => {
    let alive = true;
    listTags()
      .then((tags) => alive && dispatch({ tags, version }))
      .catch(() => alive && dispatch({ tags: [], version }));
    return () => {
      alive = false;
    };
  }, [version]);

  return useMemo(() => ({ tags: state.tags, refresh: bump }), [state.tags]);
}
