// frontend/src/components/library/find-card.tsx — Carte d'une trouvaille : pochette, titre, vitesse, tags et favori
"use client";

import { Ellipsis, Heart, Pencil, Trash } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { DropdownMenu } from "radix-ui";
import { ViewTransition } from "react";
import { CoverArt } from "@/components/library/cover-art";
import { Badge, SpeedBadge } from "@/components/ui/badge";
import type { Find } from "@/lib/api";
import { cn } from "@/lib/cn";

export type FindCardActions = {
  onToggleFavorite: (find: Find) => void;
  onEdit: (find: Find) => void;
  onDelete: (find: Find) => void;
};

type FindCardProps = FindCardActions & { find: Find };

export function FindCard({ find, onToggleFavorite, onEdit, onDelete }: FindCardProps) {
  const tags = find.tags ?? [];
  return (
    <article className="group relative h-full overflow-hidden rounded-card border border-border bg-surface transition-[border-color,transform] duration-200 ease-brand hover:-translate-y-0.5 hover:border-fg-muted/40">
      <Link
        href={`/library/${find.id}`}
        transitionTypes={["nav-forward"]}
        className="block rounded-card focus-visible:outline-offset-[-2px]"
      >
        {/* Même nom que la grande pochette de la page détail : le navigateur anime l'une
            vers l'autre (élément partagé) au lieu d'un simple changement de page */}
        <ViewTransition name={`find-cover-${find.id}`} share="morph" default="none">
          <CoverArt find={find} sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" />
        </ViewTransition>
        <div className="space-y-2 p-4">
          <div>
            <h3 className="truncate font-display text-base font-semibold">{find.title}</h3>
            <p className="truncate text-sm text-fg-muted">{find.artist}</p>
          </div>
          <SpeedBadge speed={find.edit_speed} method={find.method} />
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {tags.slice(0, 3).map((tag) => (
                <Badge key={tag}>#{tag}</Badge>
              ))}
              {tags.length > 3 && <Badge>+{tags.length - 3}</Badge>}
            </div>
          )}
        </div>
      </Link>
      <div className="absolute top-3 right-3 flex flex-col gap-1.5">
        <FavoriteButton find={find} onToggle={onToggleFavorite} />
        <CardMenu find={find} onEdit={onEdit} onDelete={onDelete} />
      </div>
    </article>
  );
}

const ROUND_BUTTON =
  "inline-flex size-9 items-center justify-center rounded-full border border-border bg-bg/70 backdrop-blur-sm transition-colors hover:bg-surface-2";

/**
 * Menu « ⋯ » (Radix DropdownMenu) : flèches, Entrée et Échap au clavier, focus rendu au bouton.
 * Affiché au survol sur grand écran, toujours au doigt (pas de survol sur mobile).
 */
function CardMenu({ find, onEdit, onDelete }: Omit<FindCardProps, "onToggleFavorite">) {
  const item =
    "flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm outline-none data-[highlighted]:bg-surface-2";
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        className={cn(
          ROUND_BUTTON,
          "text-fg-muted hover:text-fg data-[state=open]:opacity-100 pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100 pointer-fine:focus-visible:opacity-100",
        )}
        aria-label={`Actions pour ${find.title}`}
      >
        <Ellipsis className="size-4" aria-hidden="true" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={6}
          className="z-50 min-w-40 rounded-control border border-border bg-surface p-1 shadow-xl shadow-black/50 data-[state=open]:animate-dialog-in"
        >
          <DropdownMenu.Item className={item} onSelect={() => onEdit(find)}>
            <Pencil className="size-4 text-fg-muted" aria-hidden="true" />
            Modifier
          </DropdownMenu.Item>
          <DropdownMenu.Item className={item} onSelect={() => onDelete(find)}>
            <Trash className="size-4 text-fg-muted" aria-hidden="true" />
            Supprimer
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

type FavoriteButtonProps = { find: Find; onToggle: (find: Find) => void; className?: string };

/** Cœur : mise à jour optimiste (il change tout de suite) avec un petit rebond. */
export function FavoriteButton({ find, onToggle, className }: FavoriteButtonProps) {
  return (
    <motion.button
      type="button"
      onClick={() => onToggle(find)}
      aria-pressed={find.favorite}
      aria-label={
        find.favorite ? `Retirer ${find.title} des favoris` : `Ajouter ${find.title} aux favoris`
      }
      whileTap={{ scale: 0.85 }}
      className={cn(
        ROUND_BUTTON,
        find.favorite ? "text-orange" : "text-fg-muted hover:text-fg",
        className,
      )}
    >
      {/* key = état : à chaque bascule, le cœur est recréé et rejoue son rebond */}
      <motion.span
        key={String(find.favorite)}
        initial={{ scale: 0.6 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 600, damping: 14 }}
        className="inline-flex"
      >
        <Heart
          className="size-4"
          fill={find.favorite ? "currentColor" : "none"}
          aria-hidden="true"
        />
      </motion.span>
    </motion.button>
  );
}
