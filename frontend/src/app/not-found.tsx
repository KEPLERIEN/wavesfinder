// frontend/src/app/not-found.tsx — Page 404 dans le style du site : waveform plate grise et retour à l'accueil
import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-4 py-24 text-center">
      {/* Une waveform toute plate : il n'y a littéralement aucun son ici */}
      <svg viewBox="0 0 320 40" aria-hidden="true" className="mb-10 w-full max-w-sm text-neutral">
        {Array.from({ length: 40 }, (_, i) => (
          <rect key={i} x={i * 8 + 1} y={18} width={4} height={4} rx={2} fill="currentColor" />
        ))}
      </svg>
      <h1 className="font-display text-4xl font-bold">Ce son n&apos;existe pas</h1>
      <p className="mt-3 text-fg-muted">La page que tu cherches n&apos;est pas (ou plus) ici.</p>
      <Link
        href="/"
        className="mt-8 inline-flex h-11 items-center rounded-full bg-orange px-6 font-medium text-bg transition-colors hover:bg-orange-light"
      >
        Retour à l&apos;accueil
      </Link>
    </section>
  );
}
