// frontend/src/config/site.ts — Textes globaux, liens et navigation du site (une seule source)
/*
 * Tous les textes partagés sont ici (et dans team.ts) : ajouter l'anglais plus tard voudra dire
 * traduire ces fichiers, pas fouiller chaque composant.
 */

export const site = {
  name: "WavesFinder",
  tagline: "Le son original derrière n'importe quel edit, même accéléré",
  description:
    "Colle un lien TikTok : WavesFinder retrouve le morceau original, même accéléré ou ralenti, et le garde dans ta bibliothèque.",
  repoUrl: "https://github.com/KEPLERIEN/wavesfinder",
  module: "Projet du module Méthodologie DevOps",
} as const;

export type NavItem = {
  href: "/" | "/library" | "/how-it-works" | "/about";
  label: string;
  /** Libellé court pour les petits écrans (le menu est alors en bas, sous le pouce). */
  short: string;
};

// L'ordre compte : il donne le sens du glissement des transitions de page
export const navItems: NavItem[] = [
  { href: "/", label: "Analyser", short: "Analyser" },
  { href: "/library", label: "Bibliothèque", short: "Biblio" },
  { href: "/how-it-works", label: "Comment ça marche", short: "Comment" },
  { href: "/about", label: "À propos", short: "À propos" },
];

/** Index de la rubrique d'un chemin (/library/12 appartient à « Bibliothèque »). */
export function navIndexOf(pathname: string): number {
  const index = navItems.findIndex((item) =>
    item.href === "/" ? pathname === "/" : pathname.startsWith(item.href),
  );
  return index === -1 ? 0 : index;
}
