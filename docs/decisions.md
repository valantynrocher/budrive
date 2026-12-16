# Registre des décisions

## Décisions validées

| ID      | Décision                                                                                                      | Justification                                                                    |
| ------- | ------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| DEC-001 | Premier MVP public et gratuit                                                                                 | Valider l’intérêt du produit avant d’investir dans une plateforme complète.      |
| DEC-002 | Libre reconstruction du prototype                                                                             | Les investissements passés ne contraignent pas le produit.                       |
| DEC-003 | Première estimation sans compte                                                                               | Réduire la friction d’acquisition.                                               |
| DEC-004 | Sauvegarde passwordless différée                                                                              | Éviter un mot de passe supplémentaire.                                           |
| DEC-005 | IA fonctionnelle différée, sans interface conversationnelle imposée                                           | Apporter une valeur concrète.                                                    |
| DEC-006 | Comparaison de scénarios différée                                                                             | Accompagner un changement de véhicule.                                           |
| DEC-007 | Comprendre, suivre et comparer les coûts automobiles                                                          | Éclairer les décisions.                                                          |
| DEC-008 | Automobilistes attentifs à leur budget                                                                        | Hypothèses : changement de véhicule pour l’acquisition, suivi pour la rétention. |
| DEC-009 | Simplicité, exactitude économique, intelligence et décision                                                   | Rendre les résultats compréhensibles et utiles.                                  |
| DEC-010 | Landing, véhicule manuel, questionnaire, résultats mensuels et annuels, ventilation et hypothèses modifiables | Réduire le délai de mise à disposition.                                          |
| DEC-011 | Calcul historique depuis l’acquisition                                                                        | Différer les projections financières.                                            |
| DEC-012 | Possession et entretien, hors énergie et mobilité annexe                                                      | Délimiter clairement le résultat.                                                |
| DEC-013 | Collecte déclarative assistée avec modes alternatifs et quatre états                                          | Réduire la friction et rendre l’incertitude visible.                             |
| DEC-014 | Comptant et crédit, hors LOA et LLD                                                                           | Couvrir les principaux cas de possession.                                        |
| DEC-015 | Calcul dynamique et progressif, sans inscription, mobile-first                                                | Permettre une estimation immédiate et itérative.                                 |
| DEC-016 | Next.js autonome, sans backend ni base, domaine indépendant                                                   | Réduire la surface opérationnelle.                                               |
| DEC-017 | Même dépôt, historique conservé, prototype archivé                                                            | Préserver la continuité du projet.                                               |
| DEC-018 | Next.js, React, TypeScript strict, pnpm, Biome, Tailwind, shadcn/ui, Zod, Vitest, Lucide, GitHub Actions      | Favoriser productivité et maintenabilité. Playwright retiré par DEC-021.         |
| DEC-019 | Fintech minimaliste et design system léger                                                                    | Valoriser les informations financières sur mobile.                               |
| DEC-020 | Cloudflare Pages, export statique, previews PR et production après CI                                         | Viser zéro coût d’infrastructure.                                                |
| DEC-021 | Contrôles bloquants, tests unitaires, intégration ciblée et frontières, sans E2E                              | Proportionner les contrôles au MVP.                                              |
| DEC-022 | Exécution autonome en une session Codex                                                                       | Réduire les interventions intermédiaires.                                        |

## Décisions déléguées à l’agent

- **DEC-023 · Durée et arrondis.** Mois civils depuis la date d’achat, avec fraction au prorata des jours entre deux anniversaires. Les conventions sont détaillées dans [le modèle financier](domain/vehicle-cost.md).
- **DEC-024 · Agrégats progressifs.** Sans dépréciation calculable, afficher les dépenses connues. Afficher un sous-total distinct si des catégories manquent, pour maintenir l’utilité sans inventer des montants.
- **DEC-025 · Activation de la publication.** Pages Direct Upload depuis l’artefact CI, avec activation explicite de la production et accès distincts pour les previews.

## Validation humaine restante

Validation manuelle avant lancement, identification de l’éditeur et de l’hébergeur, décision sur les mentions applicables et autorisation d’activer la production. L’activation éventuelle de Web Analytics dépend d’une revue de confidentialité.
