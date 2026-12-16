# Budrive

Budrive estime le coût historique de possession et d’entretien d’un véhicule, sans compte. Le prototype précédent est conservé sous le tag `legacy/prototype`.

## Démarrage

Avec Node.js 24.15.0 (LTS) et pnpm 10.34.10 :

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm check
pnpm build
pnpm verify:export
pnpm preview
```

Le serveur de développement écoute sur `http://localhost:3000`. La prévisualisation sert localement l’export Cloudflare Pages.

[Produit](docs/product/mvp.md) · [Décisions](docs/decisions.md) · [Calcul](docs/domain/vehicle-cost.md) · [Publication](docs/engineering/deployment.md)
