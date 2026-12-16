// frontend/src/components/brand/logo.tsx — Logo WavesFinder (piste C « barre-repère », Canva) en SVG inline animable
/*
 * Redessin fidèle du design Canva retenu (lien dans la PR du logo) : cinq barres de waveform
 * et, au milieu, une barre devenue repère orange (anneau + tige), « l'endroit trouvé ».
 * Les cotes sont mesurées sur l'export Canva en 1024 px (1 unité = 1 px de l'export).
 *
 * SVG inline plutôt qu'une image : net à toutes les tailles, colorable en CSS et animable.
 * Pendant une analyse (`active`), les barres bougent comme un égaliseur (scaleY, décalées dans
 * le temps) ; le repère reste fixe. Au repos, tout est immobile ; avec prefers-reduced-motion,
 * la règle globale de globals.css fige l'animation.
 *
 * Les attributs data-part servent au script d'export (scripts/render-logo.cjs) : il recolore
 * ce même SVG pour produire les PNG de assets/, sans second dessin à tenir à jour.
 */
import { cn } from "@/lib/cn";

/** Barres noires (blanches sur fond sombre) : 26 unités de large, bouts arrondis. */
const BARS = [
  { x: 0, y: 80, h: 72 },
  { x: 39, y: 58, h: 100 },
  { x: 78, y: 35, h: 132, tip: true }, // pointe violette en bas : la touche secondaire de la DA
  { x: 165, y: 57, h: 100 },
  { x: 204, y: 82, h: 70 },
];
const BAR_WIDTH = 26;
/** Hauteur où la barre 3 passe du noir au violet. */
const TIP_START = 153;

type LogoMarkProps = { active?: boolean; className?: string };

export function LogoMark({ active = false, className }: LogoMarkProps) {
  return (
    <svg viewBox="0 0 230 185" aria-hidden="true" className={cn("h-7 w-auto shrink-0", className)}>
      {BARS.map((bar, i) => {
        const r = BAR_WIDTH / 2;
        return (
          <g
            key={bar.x}
            // transform-box: fill-box -> chaque barre se dilate depuis son propre centre
            style={{
              transformBox: "fill-box",
              transformOrigin: "center",
              animationDelay: `${i * -180}ms`,
            }}
            className={cn(active && "animate-eq")}
          >
            {bar.tip ? (
              <>
                <rect
                  data-part="tip"
                  className="fill-violet"
                  x={bar.x}
                  y={bar.y}
                  width={BAR_WIDTH}
                  height={bar.h}
                  rx={r}
                />
                {/* Haut arrondi, bas coupé net là où commence le violet */}
                <path
                  data-part="bar"
                  className="fill-fg"
                  d={`M${bar.x} ${bar.y + r}A${r} ${r} 0 0 1 ${bar.x + BAR_WIDTH} ${bar.y + r}V${TIP_START}H${bar.x}Z`}
                />
              </>
            ) : (
              <rect
                data-part="bar"
                className="fill-fg"
                x={bar.x}
                y={bar.y}
                width={BAR_WIDTH}
                height={bar.h}
                rx={r}
              />
            )}
          </g>
        );
      })}

      {/* Le repère : anneau (rayon 25, trou de 12), col qui s'affine, tige de 24 */}
      <g data-part="pin" className="fill-orange stroke-orange">
        <circle cx={136.5} cy={25} r={18.5} strokeWidth={13} fill="none" />
        <path d="M117.3 41Q124.5 58 124.5 75H148.5Q148.5 58 155.7 41Z" stroke="none" />
        <rect x={124.5} y={45} width={24} height={139} rx={12} stroke="none" />
      </g>
    </svg>
  );
}

type LogoProps = LogoMarkProps & { withName?: boolean };

export function Logo({ active, className, withName = true }: LogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark active={active} />
      {withName && (
        <span className="font-display text-lg font-bold tracking-tight">
          Waves<span className="text-orange">Finder</span>
        </span>
      )}
    </span>
  );
}
