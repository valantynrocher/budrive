# Déploiement

[Le workflow Budrive CI](../../.github/workflows/ci.yml) installe le lockfile, vérifie le code, produit `out/`, vérifie l’export et publie l’artefact `budrive-static`. La job Pages déploie exactement cet artefact. Pour tester localement, exécuter `pnpm build`, `pnpm verify:export` et `pnpm preview`. Voir la [procédure Cloudflare](https://developers.cloudflare.com/pages/how-to/use-direct-upload-with-continuous-integration/) et le [guide des exports statiques Next.js](https://nextjs.org/docs/app/guides/static-exports).

## Configuration initiale

1. Créer un projet **Direct Upload**. Choisir `main` comme branche de production. Depuis un environnement connecté à Cloudflare, exécuter `pnpm exec wrangler pages project create <nom-du-projet> --production-branch main`. Laisser GitHub Actions piloter les envois.
2. Préparer les environnements GitHub `preview` et `production`. Dans chacun, ajouter les variables `CLOUDFLARE_ACCOUNT_ID` et `CLOUDFLARE_PAGES_PROJECT` et le secret `CLOUDFLARE_API_TOKEN`. Limiter le jeton à **Account → Cloudflare Pages → Edit** sur le seul compte concerné. Dans GitHub, limiter l’environnement `production` à `main` et réserver les accès preview aux auteurs de confiance du dépôt. Voir les [paramètres d’environnements GitHub](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments).
3. Pour activer les previews, créer la variable de dépôt `PAGES_PREVIEW_ENABLED` avec la valeur `true`. Chaque PR interne utilise une branche Pages `pr-<numéro>`. L’URL apparaît dans le journal Wrangler. Les PR de forks bénéficient du contrôle et de l’artefact sans utiliser les accès Pages.
4. Si le propriétaire choisit de protéger `main`, rendre obligatoire **Budrive CI / Quality and static export**. Les tâches de publication restent conditionnelles.
5. Compléter les informations légales et valider le parcours sur une preview. Avec l’autorisation explicite de publier, définir la variable de dépôt `PAGES_PRODUCTION_ENABLED=true`. Après intégration, un push sur `main` lance les contrôles avant la publication. On peut aussi lancer manuellement **Budrive CI** sur `main` pour activer la publication du commit courant.

## Domaine et rollback

Dans le tableau de bord du projet Pages, ajouter le domaine autorisé dans **Custom domains** et suivre les instructions DNS de Cloudflare. Sans domaine personnalisé, utiliser l’URL fournie par Cloudflare lors du premier déploiement.

En cas d’incident, suspendre les nouveaux envois en désactivant `PAGES_PRODUCTION_ENABLED`, puis sélectionner un déploiement de production antérieur dans l’historique et utiliser **Rollback to this deployment**. Corriger via une PR et réactiver une fois le correctif validé. Voir la [procédure de rollback Cloudflare](https://developers.cloudflare.com/pages/configuration/rollbacks/).

## Confidentialité et lancement

Les champs du calculateur restent dans le navigateur, sans sauvegarde. Aucun script d’analytics n’est chargé. Si Web Analytics est validé, il peut être activé depuis le tableau de bord du projet pour le trafic du site, sans événement ou donnée de formulaire. Vérifier le traitement des journaux de l’hébergeur et compléter les mentions d’éditeur, de contact, d’hébergement et de confidentialité avant publication.
