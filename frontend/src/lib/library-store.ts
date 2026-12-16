// frontend/src/lib/library-store.ts — Petit bus d'événements et cache mémoire des trouvailles, partagés entre pages
"use client";
/*
 * Pourquoi : une trouvaille peut changer ailleurs que dans la liste (page détail, bouton
 * « Annuler » d'un toast après un changement de page, ajout depuis un résultat d'analyse).
 * Au lieu de recharger, la page qui affiche la liste s'abonne et se corrige toute seule.
 * Le cache sert aussi à afficher le détail d'une carte tout de suite, sans attendre l'API,
 * ce qui permet l'animation d'élément partagé (pochette qui « grandit » vers la page détail).
 */
import type { Find } from "@/lib/api";

/**
 * saved : créée ou modifiée. `insert` = l'ajouter à la liste si elle n'y est pas (création,
 * restauration) ; sans lui, une trouvaille absente de la liste affichée (page 2 non chargée)
 * n'y est pas ajoutée par erreur.
 */
export type FindChange =
  { type: "saved"; find: Find; insert?: boolean } | { type: "deleted"; id: number };

const cache = new Map<number, Find>();
const listeners = new Set<(change: FindChange) => void>();

export function rememberFinds(finds: Find[]): void {
  for (const find of finds) cache.set(find.id, find);
}

export function cachedFind(id: number): Find | null {
  return cache.get(id) ?? null;
}

export function emitFindChange(change: FindChange): void {
  if (change.type === "saved") cache.set(change.find.id, change.find);
  else cache.delete(change.id);
  for (const listener of listeners) listener(change);
}

/** S'abonne aux changements ; renvoie la fonction de désabonnement (pour un useEffect). */
export function onFindChange(listener: (change: FindChange) => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
