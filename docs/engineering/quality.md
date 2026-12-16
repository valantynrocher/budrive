# Qualité

`pnpm check` enchaîne Biome (format, imports, lint), TypeScript strict, frontières et Vitest. `pnpm build` et `pnpm verify:export` complètent la validation. En CI, ces contrôles précèdent l’envoi de l’artefact statique.

Les tests métier portent sur les invariants et les branches financières. Les tests d’intégration couvrent les saisies, la validation et la mise à jour des résultats. Les fixtures sont synthétiques. Aucun seuil global de couverture ni framework E2E.

Biome active les recommandations React, Next.js et accessibilité, les règles de placement des Hooks et de dépendances d’effet, et `noImportCycles`. Le script de frontières complète Biome en résolvant les alias, imports relatifs et exports de type via TypeScript. Il vérifie les couches réelles des fichiers et parcourt le graphe interne, y compris les modules importés via des types, pour identifier les cycles avec leur chemin.

Le lockfile est résolu depuis le seul manifeste du MVP. Il remplace les versions de `source-map-js` antérieures à 1.2.2 par la version corrigée. Réexaminer cette surcharge lorsque Next.js et Tailwind résolvent directement une version corrigée. [Avis GitHub](https://github.com/advisories/GHSA-68fv-2mgg-jv7q)

Objectif WCAG 2.2 AA. Avant publication, valider au clavier et sur mobile la navigation, le focus, les labels, les erreurs, les contrastes et les annonces des résultats actualisés. Comparer les résultats d’un achat comptant, d’un crédit et d’un dossier partiel aux attentes, puis modifier les hypothèses. Les contrôles automatisés ne constituent pas une certification.
