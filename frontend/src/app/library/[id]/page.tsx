// frontend/src/app/library/[id]/page.tsx — Page détail d'une trouvaille (/library/12)
import type { Metadata } from "next";
import { Suspense } from "react";
import { DetailSkeleton, FindDetail } from "@/components/library/find-detail";
import { PageTransition } from "@/components/layout/page-transition";

export const metadata: Metadata = { title: "Trouvaille" };

export default function FindPage() {
  return (
    <PageTransition>
      <section className="mx-auto w-full max-w-6xl px-4 pt-8 pb-16 sm:px-6 sm:pt-12">
        {/* FindDetail lit l'id dans l'URL (useParams) : sous Suspense, la coquille reste statique */}
        <Suspense fallback={<DetailSkeleton />}>
          <FindDetail />
        </Suspense>
      </section>
    </PageTransition>
  );
}
