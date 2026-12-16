// frontend/src/components/ui/button.tsx — Bouton du site : une variante principale orange, les autres discrètes
/*
 * Une seule action principale par écran : la variante « primary » (orange, texte foncé à ~7:1,
 * le blanc sur cet orange ne passe pas AA). Tout le reste est secondaire ou fantôme.
 * `buttonClasses` sert aussi aux liens qui ont l'air de boutons (<Link className=...>).
 */
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary: "bg-orange text-bg hover:bg-orange-light active:bg-orange-deep",
  secondary: "border border-border bg-surface-2 text-fg hover:border-fg-muted/60 hover:bg-surface",
  ghost: "text-fg-muted hover:bg-surface-2 hover:text-fg",
};

const sizes: Record<Size, string> = {
  sm: "h-9 gap-1.5 px-3 text-sm",
  md: "h-11 gap-2 px-5 text-sm",
  lg: "h-13 gap-2 px-7 text-base",
};

export function buttonClasses(
  variant: Variant = "secondary",
  size: Size = "md",
  className?: string,
) {
  return cn(
    "inline-flex shrink-0 items-center justify-center rounded-full font-medium whitespace-nowrap transition-[background-color,border-color,color,transform] duration-200 ease-brand select-none active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50",
    variants[variant],
    sizes[size],
    className,
  );
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size };

export function Button({ variant, size, className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={buttonClasses(variant, size, className)} {...props} />;
}
