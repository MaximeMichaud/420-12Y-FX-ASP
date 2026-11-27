# Gestion de rendez-vous

Application web de prise de rendez-vous pour des entreprises de différents secteurs. Projet individuel de Maxime Michaud, réalisé dans le cadre de l’activité synthèse de programme en Techniques de l’informatique au Cégep Garneau, à l’automne 2026.

## Liens

- [Dépôt GitLab du cours](https://gitlab.com/MaximeMichaud/420-12Y-FX-ASP)
- [Carnet de produit sur Trello](https://trello.com/b/v0NA5Yl5)

## Fonctionnalités du sprint 1

- **Comptes** : inscription d’un client ou d’une entreprise, connexion selon le rôle (client, entreprise, administrateur) et navigation adaptée à chaque rôle.
- **Profil** : consultation et modification des renseignements, changement du mot de passe avec le mot de passe actuel et désactivation de son propre compte.
- **Administration** : recherche des comptes, correction des renseignements, réinitialisation d’un mot de passe oublié, désactivation et réactivation d’un compte. Aucun compte n’est supprimé.

## Structure et technologies

| Dossier | Contenu | Technologies |
| --- | --- | --- |
| [Frontend/](Frontend/) | Interface et espaces client, entreprise et administration | Vue 3 avec l’API de composition, Pinia, Vue Router, Bootstrap 5 et Sass |
| [Backend/](Backend/) | API REST, authentification JWT et accès à la base de données | Node.js, Express, Sequelize, MariaDB et bcrypt |
| [bd/](bd/) | Exportation de la base de données avec les comptes de démonstration | MariaDB |
| [postman/](postman/) | Collection de tests de l’API | Postman |

## Installation

### Prérequis

- Node.js **26.13.1 LTS** avec npm. Avec nvm, exécuter `nvm install` puis `nvm use` à la racine du dépôt pour charger la version indiquée dans `.nvmrc`.
- Un serveur MariaDB local.
- [Git LFS](https://git-lfs.com), activé une fois par poste avec `git lfs install` avant de cloner le dépôt. L’exportation `bd/gestion-rdv.sql` y est stockée : sans Git LFS, le fichier cloné ne contient qu’un pointeur de trois lignes. Dans un dépôt déjà cloné, `git lfs pull` récupère le vrai fichier.

### 1. Base de données

Créer la base et son utilisateur dans MariaDB, en choisissant un mot de passe :

```sql
CREATE DATABASE gestion_rdv CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'gestion_rdv'@'localhost' IDENTIFIED BY 'mot-de-passe-choisi';
GRANT ALL PRIVILEGES ON gestion_rdv.* TO 'gestion_rdv'@'localhost';
```

Importer ensuite l’exportation fournie, à la racine du dépôt :

```sh
mariadb -u gestion_rdv -p gestion_rdv < bd/gestion-rdv.sql
```

### 2. API Express

```sh
cd Backend
cp .env.example .env
npm ci
npm run dev
```

Dans `.env`, inscrire le mot de passe de la base dans `DB_PASSWORD` et une longue chaîne aléatoire dans `JWT_SECRET`. La commande suivante en génère une :

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

L’API écoute sur `http://127.0.0.1:3000`. Au démarrage, elle crée les tables manquantes. Sans importer `bd/gestion-rdv.sql`, la commande `npm run seed` ajoute les comptes de démonstration. Elle peut être relancée sans créer de doublons.

### 3. Interface Vue

Dans un deuxième terminal :

```sh
cd Frontend
npm ci
npm run dev
```

Ouvrir l’adresse affichée par Vite, habituellement `http://localhost:5173`. Vite transmet les requêtes `/api` à l’API Express. Pour compiler l’interface et ses styles Bootstrap Sass, exécuter `npm run build`.

## Comptes de démonstration

Tous les comptes utilisent le mot de passe `Password123!`.

| Courriel | Rôle | Remarque |
| --- | --- | --- |
| a@example.com | Client | |
| b@example.com | Client | |
| ent1@example.com | Entreprise | Garage Saint-Roch, Québec |
| ent2@example.com | Entreprise | Salon Limoilou, Québec |
| ent3@example.com | Entreprise | Garage Plateau, Montréal |
| admin@example.com | Administrateur | Rôle attribué directement dans la base de données |
| inactif@example.com | Client | Compte désactivé, la connexion est refusée (403) |

## Tests d’API

La collection [postman/gestion-rdv.postman_collection.json](postman/gestion-rdv.postman_collection.json) teste l’inscription, la connexion et l’accès aux routes protégées, avec les codes 400, 401, 403, 404, 409 et 422. Importer la collection dans Postman et l’exécuter dans l’ordre avec le Collection Runner, l’API démarrée sur une base qui contient les comptes de démonstration. Les courriels créés sont uniques à chaque exécution, ce qui permet de relancer la collection.

La collection peut aussi s’exécuter en ligne de commande :

```sh
npx newman run postman/gestion-rdv.postman_collection.json
```

## Exportation de la base

Pour mettre à jour l’exportation après une modification des données :

```sh
mariadb-dump -u gestion_rdv -p --skip-dump-date --single-transaction gestion_rdv > bd/gestion-rdv.sql
```
