// frontend/src/app/library/page.tsx — Page « Bibliothèque » : coquille statique, la liste se charge dans le navigateur
import type { Metadata } from "next";
import { Suspense } from "react";
import { FindGridSkeleton } from "@/components/library/find-grid";
import { LibraryView } from "@/components/library/library-view";
import { PageTransition } from "@/components/layout/page-transition";

export const metadata: Metadata = {
  title: "Bibliothèque",
  description: "Tes trouvailles : les morceaux originaux retrouvés derrière les sons d'edits.",
};

export default function LibraryPage() {
  return (
    <PageTransition>
      <section className="mx-auto w-full max-w-6xl px-4 pt-10 pb-16 sm:px-6 sm:pt-14">
        {/* Suspense obligatoire : LibraryView lit les filtres dans l'URL (useSearchParams),
            connue seulement à la requête ; le reste de la page est pré-rendu au build */}
        <Suspense fallback={<FindGridSkeleton />}>
          <LibraryView />
        </Suspense>
      </section>
    </PageTransition>
  );
}
