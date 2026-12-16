// frontend/src/components/layout/site-footer.tsx — Pied de page : signature du duo, dépôt GitHub, contexte du module
import Link from "next/link";
import { LogoMark } from "@/components/brand/logo";
import { site } from "@/config/site";
import { team } from "@/config/team";

export function SiteFooter() {
  const names = team.map((member) => member.name).join(" & ");
  return (
    // pb-24 sur téléphone : le menu pilule est fixé en bas, il ne doit pas cacher le pied de page
    <footer className="mt-24 border-t border-border pb-24 md:pb-0">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-fg-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-3">
          <LogoMark className="size-5" />
          <p>
            <span className="font-display font-semibold text-fg">{site.name}</span> · par{" "}
            <Link href="/about" className="underline-offset-4 hover:text-fg hover:underline">
              {names}
            </Link>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span>{site.module}</span>
          <a
            href={site.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="underline-offset-4 hover:text-fg hover:underline"
          >
            Code sur GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}
