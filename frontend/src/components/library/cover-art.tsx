// frontend/src/components/library/cover-art.tsx — Pochette d'une trouvaille, ou visuel généré (initiales + waveform) sans pochette
import Image from "next/image";
import type { Find } from "@/lib/api";
import { cn } from "@/lib/cn";
import { initials } from "@/lib/format";
import { speedColor } from "@/lib/speed";

/**
 * Hauteurs de barres « au hasard » mais toujours les mêmes pour un même titre : on part d'un
 * hachage du texte (pas de Math.random, qui donnerait un dessin différent au serveur et au
 * navigateur, et changerait à chaque rendu).
 */
function barsFor(seed: string, count: number): number[] {
  let h = 2166136261;
  for (const char of seed) h = Math.imul(h ^ char.charCodeAt(0), 16777619);
  return Array.from({ length: count }, (_, i) => {
    h = Math.imul(h ^ (i + 1), 2654435761);
    return 0.25 + ((h >>> 0) % 1000) / 1333;
  });
}

type CoverArtProps = {
  find: Pick<Find, "title" | "artist" | "cover_url" | "edit_speed">;
  sizes: string;
  className?: string;
  /** Grande pochette visible dès l'arrivée (page détail) : préchargée. `priority` est déprécié en Next 16. */
  preload?: boolean;
};

export function CoverArt({ find, sizes, className, preload }: CoverArtProps) {
  if (find.cover_url) {
    return (
      <div className={cn("relative aspect-square overflow-hidden bg-surface-2", className)}>
        <Image
          src={find.cover_url}
          alt={`Pochette de ${find.title}, ${find.artist}`}
          fill
          sizes={sizes}
          preload={preload}
          className="object-cover"
        />
      </div>
    );
  }
  const bars = barsFor(`${find.title}${find.artist}`, 18);
  const accent = speedColor(find.edit_speed);
  return (
    <div
      aria-hidden="true"
      className={cn(
        "@container relative flex aspect-square flex-col justify-between overflow-hidden bg-surface p-[8%]",
        className,
      )}
      // Dégradé de marque discret : orange en haut à gauche, halo violet profond en bas
      style={{
        backgroundImage:
          "radial-gradient(120% 90% at 0% 0%, rgb(255 106 19 / 0.32), transparent 60%), radial-gradient(90% 80% at 100% 100%, rgb(74 63 115 / 0.75), transparent 70%)",
      }}
    >
      {/* 22cqw : la taille des initiales suit la largeur de la carte (requête de conteneur) */}
      <span className="font-display text-[clamp(1.5rem,22cqw,4.5rem)] leading-none font-extrabold tracking-tight text-fg">
        {initials(find.title)}
      </span>
      <div className="flex h-[30%] items-center gap-[3%]">
        {bars.map((height, i) => (
          <span
            key={i}
            className="flex-1 rounded-full"
            style={{ height: `${height * 100}%`, backgroundColor: accent, opacity: 0.85 }}
          />
        ))}
      </div>
    </div>
  );
}
