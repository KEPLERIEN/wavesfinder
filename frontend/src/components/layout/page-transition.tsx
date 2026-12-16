// frontend/src/components/layout/page-transition.tsx — Glissement du contenu d'une page dans le sens de la navigation
/*
 * React <ViewTransition> + View Transitions API du navigateur. Le menu pilule marque chaque
 * lien « nav-forward » (rubrique plus à droite) ou « nav-back » (plus à gauche) ; ici, chaque
 * type est relié à une animation CSS de globals.css. On le pose dans chaque page.tsx, pas dans
 * le layout : un layout reste monté d'une page à l'autre, il ne verrait jamais d'entrée/sortie.
 * Sans type (rafraîchissement, Suspense), aucune animation : default "none".
 */
import { ViewTransition, type ReactNode } from "react";

const directional = { "nav-forward": "nav-forward", "nav-back": "nav-back", default: "none" };

export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter={directional} exit={directional} default="none">
      {children}
    </ViewTransition>
  );
}
