// frontend/src/components/brand/logo.tsx — Logo WavesFinder en SVG inline (PROVISOIRE en attendant le choix Canva)
/*
 * SVG inline plutôt qu'une image : net à toutes les tailles, colorable en CSS, et surtout
 * animable. Pendant une analyse, les barres bougent comme un égaliseur (transform: scaleY,
 * décalées dans le temps) ; au repos elles sont fixes. Avec prefers-reduced-motion, la règle
 * globale de globals.css fige l'animation.
 *
 * Provisoire : cinq barres de waveform, motif commun aux pistes du brief. Il sera redessiné
 * fidèlement d'après la proposition Canva retenue.
 */
import { cn } from "@/lib/cn";

const BARS = [
  { x: 3, h: 10 },
  { x: 9, h: 18 },
  { x: 15, h: 26 },
  { x: 21, h: 16 },
  { x: 27, h: 8 },
];

type LogoMarkProps = { active?: boolean; className?: string };

export function LogoMark({ active = false, className }: LogoMarkProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={cn("size-7 shrink-0", className)}
      fill="currentColor"
    >
      {BARS.map((bar, i) => (
        <rect
          key={bar.x}
          x={bar.x - 2}
          y={16 - bar.h / 2}
          width={4}
          height={bar.h}
          rx={2}
          // transform-box: fill-box -> chaque barre se dilate depuis son propre centre
          style={{
            transformBox: "fill-box",
            transformOrigin: "center",
            animationDelay: `${i * -180}ms`,
          }}
          className={cn(i === 2 ? "fill-orange" : "fill-fg", active && "animate-eq")}
        />
      ))}
    </svg>
  );
}

type LogoProps = LogoMarkProps & { withName?: boolean };

export function Logo({ active, className, withName = true }: LogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <LogoMark active={active} />
      {withName && (
        <span className="font-display text-lg font-bold tracking-tight">
          Waves<span className="text-orange">Finder</span>
        </span>
      )}
    </span>
  );
}
