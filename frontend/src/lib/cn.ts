// frontend/src/lib/cn.ts — Assemble des classes CSS conditionnelles (sans dépendance)
/** cn("a", cond && "b", undefined) -> "a b" : les valeurs fausses sont ignorées. */
export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}
