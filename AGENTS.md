# Travailler sur Budrive

Lire [les décisions](docs/decisions.md) et la spécification du périmètre touché. Les références sont le [MVP](docs/product/mvp.md), le [domaine](docs/domain/vehicle-cost.md), l’[architecture](docs/engineering/architecture.md), la [qualité](docs/engineering/quality.md), le [design system](docs/engineering/design-system.md) et le [déploiement](docs/engineering/deployment.md).

- Préserver l’historique Git et les modifications locales. Utiliser des commits atomiques.
- Interface en français, domaine en TypeScript strict et vocabulaire financier cohérent.
- Mettre à jour la spécification touchée. Documenter les décisions structurantes et distinguer leur statut.
- Lancer `pnpm check`, `pnpm build` et `pnpm verify:export` avant livraison. Ne pas contourner les contrôles.
- Utiliser des données synthétiques. Ne jamais publier de données utilisateur ou de secrets.
- Publier en production uniquement avec autorisation explicite. Aucun E2E dans le MVP.
