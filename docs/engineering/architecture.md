# Architecture

Next.js App Router, application statique unique. `src/app` compose les pages et styles. La feature `vehicle-cost` sépare le domaine financier pur et la présentation. Le domaine accepte les données validées et une date explicite, sans horloge interne. La présentation valide la saisie brute avec Zod, conserve l’état local React et appelle le domaine. Les composants shadcn/ui restent génériques.

Dépendances autorisées : app → présentation → domaine et présentation → composants UI. Le domaine importe uniquement ses modules et Zod si une validation de domaine en a besoin. Les composants UI n’importent ni les routes ni la feature. Pas de couche application en l’absence d’orchestration supplémentaire. Composition et fonctions pures en priorité.
