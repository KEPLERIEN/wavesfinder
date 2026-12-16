// frontend/src/components/layout/site-header.tsx — En-tête : logo animé, menu pilule et lien vers le dépôt
import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/components/brand/logo";
import { GithubIcon } from "@/components/ui/brand-icons";
import { NavPill } from "@/components/layout/nav-pill";
import { site } from "@/config/site";

export function SiteHeader() {
  return (
    <>
      {/* viewTransitionName : l'en-tête reste immobile pendant les transitions de page */}
      <header
        style={{ viewTransitionName: "site-header" }}
        className="sticky top-0 z-40 border-b border-border/60 bg-bg/80 backdrop-blur-md"
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" aria-label="WavesFinder, accueil" className="rounded-lg">
            <Logo />
          </Link>
          <a
            href={site.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex size-10 items-center justify-center rounded-full text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg"
          >
            <GithubIcon className="size-5" />
            <span className="sr-only">Code source sur GitHub</span>
          </a>
        </div>
      </header>
      {/* usePathname peut suspendre sur une page dynamique (Cache Components) : le repli est
          le même menu sans rubrique surlignée, le reste de l'en-tête reste prérendu */}
      <Suspense fallback={<NavPill suspended />}>
        <NavPill />
      </Suspense>
    </>
  );
}
