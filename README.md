# Budrive

Budrive estime le coût historique de possession et d’entretien d’un véhicule, sans compte. Le prototype précédent est conservé sous le tag `legacy/prototype`.

## Démarrage

Avec Node.js 24 LTS et pnpm, prévus pour la nouvelle application :

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm check
pnpm build
pnpm verify:export
```

[Produit](docs/product/mvp.md) · [Décisions](docs/decisions.md) · [Calcul](docs/domain/vehicle-cost.md) · [Publication](docs/engineering/deployment.md)
