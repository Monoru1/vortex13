# Sécurité

- Site statique : ni serveur, ni base, ni compte, ni formulaire, ni secret, ni appel à un service tiers.
- CSP stricte : tout vient du site lui-même, sans script ni style en ligne. Voir `vercel.json` et `public/_headers`.
- Données : garage, son, volume et mouvement restent dans `localStorage`. Les identifiants lus dans l'adresse (`?voitures=`, `?a=`, `?salle=`) sont comparés à une liste fermée avant usage.
- Recette Vercel protégée par connexion sur toutes les adresses, et `noindex`.
- Dépendances : `npm audit` sans vulnérabilité connue au 28 décembre 2026.
- Les scripts de `outils/` ne tournent jamais sur le site.

Signaler un problème : passer par https://ryadsaka.com.
