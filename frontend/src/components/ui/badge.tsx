// frontend/src/components/ui/badge.tsx — Badges : vitesse de l'edit (couleur porteuse de sens) et étiquettes neutres
import type { ReactNode } from "react";
import type { Method } from "@/lib/speed";
import { kindOf, speedBadgeLabel, speedColor, speedTextColor } from "@/lib/speed";
import { cn } from "@/lib/cn";

type SpeedBadgeProps = {
  speed: number | null | undefined;
  method?: Method | null;
  className?: string;
};

/**
 * « Sped-up x1.25 · nightcore » en orange, « Slowed x0.84 · pitch conservé » en violet,
 * « Vitesse d'origine » en blanc avec un léger halo. La pastille prend la couleur exacte de la
 * vitesse ; le texte, une variante toujours lisible (AA).
 */
export function SpeedBadge({ speed, method, className }: SpeedBadgeProps) {
  const kind = kindOf(speed);
  return (
    <span
      className={cn(
        "inline-flex max-w-full items-center gap-1.5 rounded-full border border-border bg-bg/60 px-2.5 py-1 text-xs font-medium whitespace-nowrap tabular-nums",
        kind === "original" && "shadow-glow-match",
        className,
      )}
      style={{ color: speedTextColor(speed) }}
    >
      <span
        aria-hidden="true"
        className="size-2 shrink-0 rounded-full"
        style={{ backgroundColor: speedColor(speed) }}
      />
      <span className="truncate">{speedBadgeLabel(speed, method)}</span>
    </span>
  );
}

export function Badge({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full bg-surface-2 px-2 py-0.5 text-xs text-fg-muted",
        className,
      )}
    >
      {children}
    </span>
  );
}
