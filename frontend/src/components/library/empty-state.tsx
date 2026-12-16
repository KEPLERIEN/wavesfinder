// frontend/src/components/library/empty-state.tsx — État vide soigné : bibliothèque vide, ou aucun résultat pour ces filtres
import { Plus, Search } from "lucide-react";
import Link from "next/link";
import { Button, buttonClasses } from "@/components/ui/button";

type EmptyStateProps = {
  /** true = la bibliothèque a des trouvailles, mais aucune ne correspond aux filtres. */
  filtered: boolean;
  onAdd: () => void;
  onReset: () => void;
};

export function EmptyState({ filtered, onAdd, onReset }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center rounded-card border border-dashed border-border px-6 py-16 text-center">
      {/* Petite waveform décorative, plus discrète quand c'est juste un filtre trop strict */}
      <svg viewBox="0 0 120 32" aria-hidden="true" className="mb-6 h-8 w-32">
        {[8, 14, 22, 30, 18, 26, 12, 20, 28, 16, 10, 6].map((h, i) => (
          <rect
            key={i}
            x={i * 10 + 2}
            y={16 - h / 2}
            width={5}
            height={h}
            rx={2.5}
            className={filtered ? "fill-neutral" : i % 4 === 1 ? "fill-violet" : "fill-orange"}
          />
        ))}
      </svg>
      {filtered ? (
        <>
          <h2 className="font-display text-xl font-bold">Rien ne correspond</h2>
          <p className="mt-2 max-w-sm text-fg-muted">
            Aucune trouvaille ne colle à ces filtres. Élargis la recherche ou repars de zéro.
          </p>
          <Button className="mt-6" onClick={onReset}>
            <Search className="size-4" aria-hidden="true" />
            Effacer les filtres
          </Button>
        </>
      ) : (
        <>
          <h2 className="font-display text-xl font-bold">Ta bibliothèque est vide</h2>
          <p className="mt-2 max-w-sm text-fg-muted">
            Analyse un son d&apos;edit pour retrouver l&apos;original, ou ajoute à la main un
            morceau que tu connais déjà.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/" className={buttonClasses("primary")}>
              Analyser un son
            </Link>
            <Button onClick={onAdd}>
              <Plus className="size-4" aria-hidden="true" />
              Ajouter à la main
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
