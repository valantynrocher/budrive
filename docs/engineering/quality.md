# Qualité

`pnpm check` enchaîne Biome (format, imports, lint), TypeScript strict, frontières et Vitest. `pnpm build` et `pnpm verify:export` complètent la validation. En CI, ces contrôles précèdent l’envoi de l’artefact statique.

Les tests métier portent sur les invariants et les branches financières. Les tests d’intégration couvrent les saisies, la validation et la mise à jour des résultats. Les fixtures sont synthétiques. Aucun seuil global de couverture ni framework E2E.

Objectif WCAG 2.2 AA. Avant publication, valider au clavier et sur mobile la navigation, le focus, les labels, les erreurs, les contrastes et les annonces des résultats actualisés. Comparer les résultats d’un achat comptant, d’un crédit et d’un dossier partiel aux attentes, puis modifier les hypothèses. Les contrôles automatisés ne constituent pas une certification.
