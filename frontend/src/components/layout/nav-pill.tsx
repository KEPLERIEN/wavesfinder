// frontend/src/components/layout/nav-pill.tsx — Menu pilule flottant avec pastille glissante (en haut, en bas sur téléphone)
"use client";

import { LayoutGroup, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { navIndexOf, navItems } from "@/config/site";
import { cn } from "@/lib/cn";

type NavPillProps = { pathname: string | null };

/** Rendu pur du menu ; `pathname` null = pas encore connu (aucune rubrique surlignée). */
function NavPillView({ pathname }: NavPillProps) {
  const current = pathname === null ? -1 : navIndexOf(pathname);
  return (
    // LayoutGroup : la pastille (layoutId) glisse d'un lien à l'autre au lieu de réapparaître
    <LayoutGroup id="site-nav">
      <ul className="flex items-center gap-1 rounded-full border border-border bg-surface/85 p-1 shadow-lg shadow-black/40 backdrop-blur-md">
        {navItems.map((item, index) => {
          const active = index === current;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                // Sens du glissement : vers une rubrique plus à droite = on avance
                transitionTypes={
                  current === -1 || index === current
                    ? undefined
                    : [index > current ? "nav-forward" : "nav-back"]
                }
                className={cn(
                  "relative block rounded-full px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors duration-200 sm:px-4",
                  active ? "text-bg" : "text-fg-muted hover:text-fg",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-0 rounded-full bg-orange"
                    transition={{ type: "spring", stiffness: 500, damping: 40 }}
                  />
                )}
                <span className="relative sm:hidden">{item.short}</span>
                <span className="relative hidden sm:inline">{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </LayoutGroup>
  );
}

const noSubscribe = () => () => {};

/** false pendant le rendu serveur et l'hydratation, true ensuite (sans setState dans un effet). */
function useHydrated(): boolean {
  return useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );
}

function NavPillLive() {
  const pathname = usePathname();
  // La page 404 est prérendue une seule fois pour toutes les adresses inconnues : son chemin au
  // build n'est pas celui du navigateur. On surligne donc la rubrique après l'hydratation
  // (méthode recommandée par la doc de usePathname), jamais de décalage serveur/client.
  return <NavPillView pathname={useHydrated() ? pathname : null} />;
}

/** Fixé en bas sur téléphone (sous le pouce), en haut au centre à partir du format tablette. */
export function NavPill({ suspended = false }: { suspended?: boolean }) {
  return (
    <nav
      aria-label="Navigation principale"
      style={{ viewTransitionName: "site-nav" }}
      className="fixed inset-x-0 bottom-4 z-50 flex justify-center px-3 md:top-3 md:bottom-auto"
    >
      {suspended ? <NavPillView pathname={null} /> : <NavPillLive />}
    </nav>
  );
}
