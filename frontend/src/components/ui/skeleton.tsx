// frontend/src/components/ui/skeleton.tsx — Bloc gris qui pulse pendant un chargement (évite les sauts de mise en page)
import { cn } from "@/lib/cn";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn("animate-pulse rounded-lg bg-surface-2", className)} />
  );
}
