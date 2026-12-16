// frontend/src/components/library/find-detail.tsx — Détail d'une trouvaille : grande pochette, vitesse, passage, liens, actions
"use client";
/*
 * Si l'on arrive depuis la grille, la trouvaille est déjà dans le cache (library-store) : la
 * page s'affiche tout de suite et la pochette « grandit » depuis la carte (même nom de
 * ViewTransition des deux côtés). On redemande quand même la version à jour à l'API.
 * Arrivé par un lien direct, on affiche un squelette le temps de la requête.
 */
import { ArrowLeft, ExternalLink, Pencil, Trash } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ViewTransition, useEffect, useState, type ReactNode } from "react";
import { CoverArt } from "@/components/library/cover-art";
import { DeleteDialog } from "@/components/library/delete-dialog";
import { FavoriteButton } from "@/components/library/find-card";
import { FindFormDialog } from "@/components/library/find-form-dialog";
import { useFindActions } from "@/components/library/use-find-actions";
import { PlatformIcon } from "@/components/ui/brand-icons";
import { Badge, SpeedBadge } from "@/components/ui/badge";
import { Button, buttonClasses } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { ApiError, getFind, type Find } from "@/lib/api";
import { formatDate, formatPassage } from "@/lib/format";
import { cachedFind, emitFindChange, onFindChange } from "@/lib/library-store";
import { platformLabels } from "@/lib/links";
import { useHealth } from "@/lib/use-health";
import { useTags } from "@/lib/use-library";

type Loaded = { id: number; find: Find | null; error: ApiError | null };

export function FindDetail() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const valid = Number.isInteger(id) && id > 0;

  const [state, setState] = useState<Loaded>(() => ({
    id,
    find: valid ? cachedFind(id) : null,
    error: null,
  }));
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const router = useRouter();
  const toast = useToast();
  const health = useHealth();
  const { tags } = useTags();
  const { toggleFavorite } = useFindActions();

  useEffect(() => {
    if (!valid) return;
    let alive = true;
    getFind(id)
      .then((find) => alive && setState({ id, find, error: null }))
      .catch((error: unknown) => {
        if (!alive) return;
        const apiError =
          error instanceof ApiError ? error : new ApiError("internal", String(error), 0);
        setState((current) => ({ ...current, id, error: apiError }));
      });
    // Modifiée ailleurs (favori, formulaire) : on suit
    const unsubscribe = onFindChange((change) => {
      if (change.type === "saved" && change.find.id === id) {
        setState({ id, find: change.find, error: null });
      }
    });
    return () => {
      alive = false;
      unsubscribe();
    };
  }, [id, valid]);

  const find = state.id === id ? state.find : null;
  const notFound = !valid || state.error?.code === "find_not_found";

  if (notFound) {
    return (
      <div className="flex flex-col items-center py-20 text-center">
        <h1 className="font-display text-3xl font-bold">Trouvaille introuvable</h1>
        <p className="mt-3 max-w-sm text-fg-muted">
          Elle a peut-être été supprimée. Le reste de ta bibliothèque t&apos;attend.
        </p>
        <Link href="/library" className={buttonClasses("primary", "md", "mt-6")}>
          Retour à la bibliothèque
        </Link>
      </div>
    );
  }

  if (!find) {
    return state.error ? (
      <p className="py-20 text-center text-fg-muted">{state.error.message}</p>
    ) : (
      <DetailSkeleton />
    );
  }

  const passage = formatPassage(find.passage_start, find.passage_end);
  const linkPlatform =
    find.platform === "tiktok" || find.platform === "youtube" || find.platform === "instagram"
      ? find.platform
      : null;

  return (
    <>
      <BackLink />
      <div className="grid gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-12">
        <ViewTransition name={`find-cover-${find.id}`} share="morph" default="none">
          <CoverArt
            find={find}
            sizes="(max-width: 768px) 100vw, 40vw"
            preload
            className="rounded-card border border-border"
          />
        </ViewTransition>

        <div className="flex flex-col">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h1 className="font-display text-3xl font-extrabold tracking-tight break-words sm:text-5xl">
                {find.title}
              </h1>
              <p className="mt-2 text-lg text-fg-muted">{find.artist}</p>
            </div>
            <FavoriteButton find={find} onToggle={toggleFavorite} className="mt-1 size-11" />
          </div>

          <dl className="mt-8 grid gap-5 sm:grid-cols-2">
            <Detail label="Vitesse de l'edit">
              <SpeedBadge speed={find.edit_speed} method={find.method} className="text-sm" />
            </Detail>
            <Detail label="Passage dans l'original">
              {passage ? (
                <span className="text-lg tabular-nums">ton extrait = {passage}</span>
              ) : (
                <span className="text-fg-muted">Non renseigné</span>
              )}
            </Detail>
            <Detail label="Source">
              {linkPlatform ? (
                <span className="inline-flex items-center gap-2">
                  <PlatformIcon platform={linkPlatform} className="size-4" />
                  {platformLabels[linkPlatform]}
                </span>
              ) : (
                platformLabels[find.platform]
              )}
            </Detail>
            <Detail label="Ajoutée le">{formatDate(find.created_at)}</Detail>
          </dl>

          {(find.tags ?? []).length > 0 && (
            <div className="mt-6 flex flex-wrap gap-1.5">
              {(find.tags ?? []).map((tag) => (
                <Link key={tag} href={`/library?tag=${encodeURIComponent(tag)}`}>
                  <Badge className="px-2.5 py-1 text-sm hover:text-fg">#{tag}</Badge>
                </Link>
              ))}
            </div>
          )}

          {find.note && (
            <blockquote className="mt-6 border-l-2 border-violet pl-4 whitespace-pre-line text-fg-muted">
              {find.note}
            </blockquote>
          )}

          <div className="mt-8 flex flex-wrap gap-2">
            <a
              href={find.spotify_search_url}
              target="_blank"
              rel="noreferrer"
              className={buttonClasses("primary")}
            >
              Écouter l&apos;original sur Spotify
              <ExternalLink className="size-4" aria-hidden="true" />
            </a>
            {find.source_url && (
              <a
                href={find.source_url}
                target="_blank"
                rel="noreferrer"
                className={buttonClasses("secondary")}
              >
                Ouvrir l&apos;edit
                <ExternalLink className="size-4" aria-hidden="true" />
              </a>
            )}
            <Button variant="ghost" onClick={() => setEditing(true)}>
              <Pencil className="size-4" aria-hidden="true" />
              Modifier
            </Button>
            <Button variant="ghost" onClick={() => setDeleting(true)}>
              <Trash className="size-4" aria-hidden="true" />
              Supprimer
            </Button>
          </div>
        </div>
      </div>

      <FindFormDialog
        open={editing}
        onOpenChange={setEditing}
        find={find}
        tags={tags}
        platforms={health?.platforms}
        onSaved={(saved) => {
          emitFindChange({ type: "saved", find: saved });
          toast.show("Modifications enregistrées");
        }}
      />
      <DeleteDialog
        open={deleting}
        find={find}
        onOpenChange={setDeleting}
        onDeleted={() => router.push("/library", { transitionTypes: ["nav-back"] })}
      />
    </>
  );
}

function BackLink() {
  return (
    <Link
      href="/library"
      transitionTypes={["nav-back"]}
      className="mb-6 inline-flex items-center gap-2 text-sm text-fg-muted transition-colors hover:text-fg"
    >
      <ArrowLeft className="size-4" aria-hidden="true" />
      Bibliothèque
    </Link>
  );
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="mb-1.5 text-xs font-medium tracking-wide text-fg-muted uppercase">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div aria-label="Chargement de la trouvaille">
      <Skeleton className="mb-6 h-5 w-28" />
      <div className="grid gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-12">
        <Skeleton className="aspect-square rounded-card" />
        <div className="space-y-4">
          <Skeleton className="h-12 w-3/4" />
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="mt-8 h-24 w-full" />
        </div>
      </div>
    </div>
  );
}
