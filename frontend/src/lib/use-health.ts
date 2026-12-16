// frontend/src/lib/use-health.ts — Capacités du back (sources de liens, dépôt de fichier), lues une fois par visite
"use client";
/*
 * GET /api/health dit quelles sources Enzo a activées (`platforms`) et si le dépôt de fichier
 * est permis (`upload`). Le front n'affiche que celles-là. Une seule requête par visite : la
 * promesse est gardée au niveau du module et partagée par tous les composants.
 */
import { useEffect, useState } from "react";
import { getHealth, type Health } from "@/lib/api";

let pending: Promise<Health | null> | null = null;

function loadHealth(): Promise<Health | null> {
  // En cas d'échec, on oublie la promesse : la prochaine page retentera
  pending ??= getHealth().catch(() => {
    pending = null;
    return null;
  });
  return pending;
}

/** undefined = en cours, null = API injoignable, sinon les capacités. */
export function useHealth(): Health | null | undefined {
  const [health, setHealth] = useState<Health | null | undefined>(undefined);
  useEffect(() => {
    let alive = true;
    loadHealth().then((value) => alive && setHealth(value));
    return () => {
      alive = false;
    };
  }, []);
  return health;
}
