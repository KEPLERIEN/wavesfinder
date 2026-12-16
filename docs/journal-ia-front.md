<!-- docs/journal-ia-front.md — Journal factuel des erreurs et corrections faites à Claude côté frontend -->
# Journal IA — Frontend (Baptiste)

| Date | Proposition de Claude | Ce qui n'allait pas | Correction appliquée |
|---|---|---|---|
| 2026-12-16 | Script `typecheck` = `tsc --noEmit` seul. | Échec immédiat : `Cannot find name 'LayoutProps'`. Ce type global est généré par Next 16 dans `.next/types`, absent tant que `next dev` ou `next build` n'a pas tourné (cas de la CI). | Script `next typegen && tsc --noEmit`, comme l'indique la doc embarquée (`next.md`, section `next typegen`). |
| 2026-12-16 | Menu pilule : rubrique active calculée directement avec `usePathname()` pendant le rendu serveur. | En production, la page 404 (prérendue une seule fois sous `/_not-found`) donnait une erreur React n° 418 (le HTML du serveur ne correspondait pas au rendu du navigateur sur `/library`). | Rubrique surlignée seulement après l'hydratation (`useSyncExternalStore`), méthode recommandée par la doc de `usePathname` ; capture vérifiée sans erreur. |
