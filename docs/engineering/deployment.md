# Déploiement

L’export Next.js statique produit `out/`. GitHub Actions contrôle et archive ce répertoire, puis le déploie sur un projet Cloudflare Pages Direct Upload si configuré. Voir la [procédure Cloudflare](https://developers.cloudflare.com/pages/how-to/use-direct-upload-with-continuous-integration/).

Créer un projet Direct Upload dont la branche de production est `main`. Préparer les environnements GitHub preview et production, limiter le jeton à la permission Cloudflare Pages Edit pour le compte du projet et conserver les références de compte et de projet dans les paramètres GitHub. Les previews de forks passent les contrôles sans jeton de déploiement. La production nécessite une activation autorisée après la validation manuelle et légale.

Configurer un domaine personnalisé depuis le projet Pages si souhaité. En cas d’incident, sélectionner un déploiement de production antérieur dans l’historique du projet, puis corriger via une PR. Garder la CI comme seul déclencheur de publication normale.

Les données du formulaire restent dans le navigateur, sans sauvegarde. Les mentions d’éditeur, de contact, d’hébergement et le traitement des journaux doivent être finalisés pour le lancement. Web Analytics est désactivé tant que sa configuration et la confidentialité ne sont pas validées.
