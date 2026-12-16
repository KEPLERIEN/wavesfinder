// frontend/src/components/ui/count-up.tsx — Nombre qui défile jusqu'à sa valeur (count-up), figé si mouvement réduit
"use client";

import { animate, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

type CountUpProps = { value: number; decimals?: number; className?: string };

const format = (n: number, decimals: number) =>
  n.toLocaleString("fr-FR", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

/**
 * On écrit directement dans le nœud texte (ref) au lieu d'un setState à chaque image :
 * aucun re-rendu React pendant l'animation. Le HTML du serveur contient déjà la bonne valeur
 * (lisible sans JavaScript) ; le défilement part de la valeur précédente (0 au premier affichage).
 */
export function CountUp({ value, decimals = 0, className }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const previous = useRef(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const from = previous.current;
    previous.current = value;
    if (reduced || from === value) {
      node.textContent = format(value, decimals);
      return;
    }
    const controls = animate(from, value, {
      duration: 0.8,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        node.textContent = format(latest, decimals);
      },
    });
    return () => controls.stop();
  }, [value, decimals, reduced]);

  return (
    <span ref={ref} className={className}>
      {format(value, decimals)}
    </span>
  );
}
