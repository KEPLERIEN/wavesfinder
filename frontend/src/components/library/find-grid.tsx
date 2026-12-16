// frontend/src/components/library/find-grid.tsx — Grille animée des trouvailles (filtre, tri, suppression)
"use client";
/*
 * Motion `layout` : quand une carte change de place (tri, filtre) ou qu'une voisine disparaît,
 * elle glisse vers sa nouvelle position au lieu de sauter. AnimatePresence garde une carte
 * supprimée le temps de son animation de sortie, puis les autres se resserrent.
 * `mode="popLayout"` retire tout de suite la carte sortante de la mise en page.
 */
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { FindCard, type FindCardActions } from "@/components/library/find-card";
import { Skeleton } from "@/components/ui/skeleton";
import type { Find } from "@/lib/api";

type FindGridProps = FindCardActions & { finds: Find[] };

const GRID = "grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4";

export function FindGrid({ finds, ...actions }: FindGridProps) {
  const reduced = useReducedMotion();
  return (
    <ul className={GRID}>
      <AnimatePresence mode="popLayout" initial={false}>
        {finds.map((find) => (
          <motion.li
            key={find.id}
            layout={!reduced}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <FindCard find={find} {...actions} />
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}

export function FindGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <ul className={GRID} aria-label="Chargement de la bibliothèque">
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="overflow-hidden rounded-card border border-border bg-surface">
          <Skeleton className="aspect-square rounded-none" />
          <div className="space-y-2 p-4">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
            <Skeleton className="h-6 w-28 rounded-full" />
          </div>
        </li>
      ))}
    </ul>
  );
}
