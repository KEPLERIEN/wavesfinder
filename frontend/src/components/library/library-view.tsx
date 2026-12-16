// frontend/src/components/library/library-view.tsx — Page Bibliothèque côté navigateur : filtres, grille, ajout, modification, suppression
"use client";
/*
 * Chef d'orchestre de la bibliothèque. Les filtres sont lus dans l'URL (useSearchParams) et
 * écrits avec history.pushState/replaceState : Next les intègre à son routeur sans requête
 * serveur, et Précédent annule un filtre. La recherche tapée utilise replaceState (une lettre
 * n'est pas une étape d'historique). Toute modification passe par le petit bus
 * library-store : la liste se corrige elle-même, qu'elle vienne d'ici ou d'une autre page.
 */
import { Plus, RotateCw } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useReducer, useState } from "react";
import { DeleteDialog } from "@/components/library/delete-dialog";
import { EmptyState } from "@/components/library/empty-state";
import { FiltersBar } from "@/components/library/filters-bar";
import { FindFormDialog } from "@/components/library/find-form-dialog";
import { FindGrid, FindGridSkeleton } from "@/components/library/find-grid";
import { useFindActions } from "@/components/library/use-find-actions";
import { Button } from "@/components/ui/button";
import { CountUp } from "@/components/ui/count-up";
import { useToast } from "@/components/ui/toast";
import type { Find, Platform } from "@/lib/api";
import { emitFindChange, onFindChange, rememberFinds } from "@/lib/library-store";
import { useHealth } from "@/lib/use-health";
import {
  filtersFromParams,
  hasActiveFilters,
  matchesFilters,
  noFilters,
  paramsFromFilters,
  useFindList,
  useTags,
  type LibraryFilters,
} from "@/lib/use-library";

/** Sources proposées dans le filtre : celles activées par le back, plus le dépôt et « autre ». */
function filterPlatforms(enabled: string[] | undefined): Platform[] {
  const links = (enabled ?? ["tiktok", "youtube"]).filter((p): p is Platform =>
    ["tiktok", "youtube", "instagram"].includes(p),
  );
  return [...links, "upload", "other"];
}

/** Fenêtre ouverte ou non ; `find` reste rempli après fermeture, le temps de l'animation de sortie. */
type Target = { open: boolean; find: Find | null };
const closed: Target = { open: false, find: null };

export function LibraryView() {
  const searchParams = useSearchParams();
  const filters = useMemo(
    () => filtersFromParams(new URLSearchParams(searchParams.toString())),
    [searchParams],
  );
  const list = useFindList(filters);
  const { tags, refresh: refreshTags } = useTags();
  const health = useHealth();
  const { toggleFavorite } = useFindActions();
  const toast = useToast();

  const [form, setForm] = useState<Target>(closed);
  const [toDelete, setToDelete] = useState<Target>(closed);
  const [resetKey, bumpResetKey] = useReducer((n: number) => n + 1, 0);

  const openForm = (find: Find | null) => setForm({ open: true, find });
  const openDelete = (find: Find) => setToDelete({ open: true, find });

  const setFilters = (patch: Partial<LibraryFilters>) => {
    const query = paramsFromFilters({ ...filters, ...patch });
    const url = query ? `${window.location.pathname}?${query}` : window.location.pathname;
    if ("q" in patch && Object.keys(patch).length === 1) window.history.replaceState(null, "", url);
    else window.history.pushState(null, "", url);
  };

  const resetFilters = () => {
    bumpResetKey();
    setFilters(noFilters);
  };

  // Chaque changement (ici, page détail, toast « Annuler ») corrige la liste sans la recharger
  const { upsert, remove } = list;
  useEffect(
    () =>
      onFindChange((change) => {
        if (change.type === "deleted") remove(change.id);
        else if (matchesFilters(change.find, filters)) upsert(change.find, change.insert);
        else remove(change.find.id);
        refreshTags();
      }),
    [filters, upsert, remove, refreshTags],
  );

  // Les cartes affichées alimentent le cache : la page détail s'ouvre sans attendre l'API
  useEffect(() => rememberFinds(list.items), [list.items]);

  const onSaved = (find: Find, created: boolean) => {
    emitFindChange({ type: "saved", find, insert: created });
    toast.show(
      created ? `« ${find.title} » ajoutée à ta bibliothèque` : "Modifications enregistrées",
    );
  };

  const filtered = hasActiveFilters(filters);
  const platforms = filterPlatforms(health?.platforms);
  const firstLoad = list.loading && list.items.length === 0;

  return (
    <>
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
            Bibliothèque
          </h1>
          <p className="mt-2 text-fg-muted" aria-live="polite">
            {firstLoad ? (
              "Chargement…"
            ) : (
              <>
                <CountUp value={list.total} className="nums font-medium text-fg" />{" "}
                {list.total > 1 ? "trouvailles" : "trouvaille"}
                {filtered ? " pour ces filtres" : ""}
              </>
            )}
          </p>
        </div>
        <Button variant="primary" onClick={() => openForm(null)}>
          <Plus className="size-4" aria-hidden="true" />
          Ajouter à la main
        </Button>
      </header>

      <FiltersBar
        filters={filters}
        tags={tags}
        platforms={platforms}
        onChange={setFilters}
        resetKey={resetKey}
      />

      <div className="mt-6" aria-busy={list.loading}>
        {list.error ? (
          <div className="flex flex-col items-center rounded-card border border-border px-6 py-14 text-center">
            <p className="max-w-sm text-fg-muted">{list.error.message}</p>
            <Button className="mt-5" onClick={list.retry}>
              <RotateCw className="size-4" aria-hidden="true" />
              Réessayer
            </Button>
          </div>
        ) : firstLoad ? (
          <FindGridSkeleton />
        ) : list.items.length === 0 && !list.loading ? (
          <EmptyState filtered={filtered} onAdd={() => openForm(null)} onReset={resetFilters} />
        ) : (
          // Pendant un nouveau filtre, l'ancienne grille reste visible, atténuée : pas de saut
          <div className={list.loading ? "opacity-60 transition-opacity" : "transition-opacity"}>
            <FindGrid
              finds={list.items}
              onToggleFavorite={toggleFavorite}
              onEdit={openForm}
              onDelete={openDelete}
            />
          </div>
        )}

        {list.hasMore && !list.loading && !list.error && (
          <div className="mt-8 flex flex-col items-center gap-2">
            <Button onClick={list.loadMore} disabled={list.loadingMore}>
              {list.loadingMore ? "Chargement…" : "Charger plus"}
            </Button>
            <p className="nums text-xs text-fg-muted">
              {list.items.length} sur {list.total}
            </p>
          </div>
        )}
      </div>

      <FindFormDialog
        open={form.open}
        onOpenChange={(open) => setForm((current) => ({ ...current, open }))}
        find={form.find}
        tags={tags}
        platforms={health?.platforms}
        onSaved={onSaved}
      />
      <DeleteDialog
        open={toDelete.open}
        find={toDelete.find}
        onOpenChange={(open) => setToDelete((current) => ({ ...current, open }))}
      />
    </>
  );
}
