# Gestion de rendez-vous

Application web de prise de rendez-vous pour des entreprises de différents secteurs. Projet individuel de Maxime Michaud, réalisé dans le cadre de l’activité synthèse de programme en Techniques de l’informatique au Cégep Garneau, à l’automne 2026.

## Liens

- [Dépôt GitLab du cours](https://gitlab.com/MaximeMichaud/420-12Y-FX-ASP)
- [Carnet de produit sur Trello](https://trello.com/b/v0NA5Yl5)

## Fonctionnalités prévues

- **Clientèle** : consulter les entreprises sans compte, chercher un service par catégorie dans un rayon choisi et trier les résultats par prix. Le client se connecte pour réserver un créneau pour un seul service. Une fois le service rendu, il peut le noter et laisser un commentaire.
- **Entreprises** : publier leurs services, en fixer le prix et la durée, gérer les disponibilités dans un calendrier hebdomadaire ou mensuel et définir les délais de réservation et d’annulation.
- **Administration** : assurer le soutien aux utilisateurs, réinitialiser un mot de passe oublié, gérer le statut des comptes et modérer les services et les commentaires.

## Structure et technologies

| Dossier | Rôle | Technologies prévues |
| --- | --- | --- |
| [Frontend/](Frontend/) | Interface de réservation et espaces client, entreprise et administration | Vue 3 avec l’API de composition, Pinia, Bootstrap 5 et Sass |
| [Backend/](Backend/) | API REST, authentification et accès à la base de données locale | Node.js, Express, Sequelize et MariaDB |

## Démarrage local

Le projet utilise Node.js **26.13.1 LTS** avec npm. Avec nvm, exécuter `nvm install` puis `nvm use` à la racine du dépôt pour charger la version indiquée dans `.nvmrc`. Ouvrir deux terminaux à la racine du dépôt.

**Terminal 1 : API Express**

```sh
cd Backend
npm ci
npm run dev
```

**Terminal 2 : interface Vue**

```sh
cd Frontend
npm ci
npm run dev
```

Ouvrir l’adresse affichée par Vite (habituellement `http://localhost:5173`). La page d’accueil affiche **API en ligne** quand elle reçoit `{"status":"ok"}` de `GET /api/health`. Vite transmet les requêtes `/api` au serveur Express sur `http://127.0.0.1:3000`. Cette vérification fonctionne dès l’installation, sans base de données.

Pour compiler l’interface et ses styles Bootstrap Sass, exécuter `npm run build` dans `Frontend/`.

## Premier sprint

Les deux projets démarrent localement et communiquent par HTTP. Le premier sprint porte sur l’inscription des clients et des entreprises, la connexion selon le rôle et la gestion des comptes. Des données de démonstration et une collection Postman serviront à vérifier ces parcours.
