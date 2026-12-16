// frontend/src/app/page.tsx — Page « Analyser » : héros et champ de lien (l'analyse arrive à l'étape suivante)
import { PageTransition } from "@/components/layout/page-transition";
import { site } from "@/config/site";

export default function HomePage() {
  return (
    <PageTransition>
      <section className="mx-auto w-full max-w-4xl px-4 pt-16 pb-12 text-center sm:px-6 sm:pt-24">
        <h1 className="font-display text-5xl font-extrabold tracking-tight sm:text-7xl">
          {site.tagline.split(" ").map((word, i) => (
            // Révélation mot à mot en CSS pur : rendu serveur, aucun JavaScript nécessaire
            <span
              key={i}
              className="inline-block animate-word-in"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              {word}&nbsp;
            </span>
          ))}
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-lg text-fg-muted">{site.description}</p>
      </section>
    </PageTransition>
  );
}
