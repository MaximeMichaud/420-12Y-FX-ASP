# Gestion de rendez-vous

Application web de prise de rendez-vous pour des entreprises de différents secteurs. Projet individuel de Maxime Michaud, réalisé dans le cadre de l’activité synthèse de programme en Techniques de l’informatique au Cégep Garneau, à l’automne 2026.

## Liens

- [Dépôt GitLab du cours](https://gitlab.com/MaximeMichaud/420-12Y-FX-ASP)
- [Carnet de produit sur Trello](https://trello.com/b/v0NA5Yl5)

## Fonctionnalités du sprint 1

- **Comptes** : inscription d’un client ou d’une entreprise, connexion selon le rôle (client, entreprise, administrateur) et navigation adaptée à chaque rôle.
- **Profil** : consultation et modification des renseignements, changement du mot de passe avec le mot de passe actuel et désactivation de son propre compte.
- **Administration** : recherche des comptes, correction des renseignements, réinitialisation d’un mot de passe oublié, désactivation et réactivation d’un compte. Aucun compte n’est supprimé.

## Fonctionnalités du sprint 2

- **Profil client** : téléphone et adresse facultatifs. L’adresse est localisée par Nominatim (OpenStreetMap).
- **Entreprise** : adresse localisée par Nominatim, logo et site web, publication, modification et retrait des services (prix et durée), heures d’ouverture et périodes bloquées. Les délais de réservation et d’annulation se règlent une fois pour toute l’entreprise, dans son profil, et valent pour tous ses services.
- **Recherche** : liste publique des entreprises par nom, service et catégorie, avec tri par prix. Un client qui a une adresse règle un rayon en kilomètres autour de chez lui (recherche par zone carrée).
- **Fiche et réservation** : fiche publique avec les heures d’ouverture et les services, créneaux libres mis à jour toutes les 15 secondes, réservation d’un créneau par un client. Le rendez-vous est confirmé dès la réservation.
- **Administration** : création, renommage, désactivation et suppression des catégories.

## Fonctionnalités du sprint 3

- **Mes rendez-vous** : le client et l’entreprise ont chacun leur page « Mes rendez-vous », avec les rendez-vous à venir et passés et leur statut. Le client annule un rendez-vous confirmé, au plus tard au délai d’annulation de l’entreprise. L’entreprise peut toujours annuler, même un rendez-vous terminé quand le client n’est pas venu : il ne compte alors plus dans ses revenus estimés.
- **Calendrier de l’entreprise** : vue par semaine et vue par mois, avec les rendez-vous, les périodes bloquées et les heures d’ouverture. L’entreprise y annule un rendez-vous confirmé ou terminé.
- **Statut terminé** : un rendez-vous dont la fin est passée devient terminé sans aucune action, sauf s’il est annulé.
- **Horaire, périodes bloquées et services** : bloquer une période ou supprimer une plage des heures d’ouverture annule les rendez-vous qui s’y trouvent. Un service qui a des rendez-vous à venir ne peut pas être retiré.
- **Notifications** : une cloche dans la barre de navigation annonce à l’entreprise chaque réservation et chaque annulation faite par un client, et au client chaque annulation faite par l’entreprise, y compris par une période bloquée ou par une plage horaire supprimée. La liste se met à jour toutes les 30 secondes.
- **Avis** : le client note de 1 à 5 un rendez-vous terminé, avec un commentaire facultatif. Un avis envoyé ne se modifie plus : seul l’administrateur peut le masquer. La fiche publique affiche la note moyenne et les avis de chaque service.
- **Tableau de bord de l’entreprise** : pour une période choisie, nombre de rendez-vous par statut, revenus estimés, taux d’annulation et note moyenne de chaque service. Les revenus estimés sont la somme des prix des rendez-vous terminés : aucun paiement n’est enregistré.
- **Modération** : l’administrateur désactive ou réactive un service ou un avis. Rien n’est supprimé et le texte d’un avis n’est jamais réécrit.
- **Recherche** : la liste des entreprises est découpée en pages par la base de données (6, 12 ou 24 entreprises par page). Un visiteur peut utiliser sa position actuelle pour le rayon, avec son autorisation ; cette position n’est jamais enregistrée.
- **Entreprises** : une entreprise consulte la liste et les fiches des autres entreprises, sans pouvoir réserver.
- **Réactivation** : un compte désactivé par son propriétaire se réactive à la page de connexion, avec son courriel et son mot de passe. Un compte désactivé par un administrateur reste bloqué.

## Structure et technologies

| Dossier | Contenu | Technologies |
| --- | --- | --- |
| [Frontend/](Frontend/) | Interface et espaces client, entreprise et administration | Vue 3 avec l’API de composition, Pinia, Vue Router, Bootstrap 5 et Sass |
| [Backend/](Backend/) | API REST, authentification JWT et accès à la base de données | Node.js, Express, Sequelize, MariaDB, bcrypt et multer |
| [bd/](bd/) | Exportation de la base de données avec les données de démonstration | MariaDB |
| [docs/](docs/) | Diagramme entité-association | Mermaid |

## Diagramme entité-association

Le diagramme reprend le schéma de la base `gestion_rdv`. Ses versions [PNG](docs/diagramme-ea.png) et [PDF](docs/diagramme-ea.pdf) sont générées à partir de [docs/diagramme-ea.mmd](docs/diagramme-ea.mmd) :

```sh
npx -p @mermaid-js/mermaid-cli mmdc -i docs/diagramme-ea.mmd -o docs/diagramme-ea.pdf
npx -p @mermaid-js/mermaid-cli mmdc -i docs/diagramme-ea.mmd -o docs/diagramme-ea.png
```

```mermaid
---
title: Gestion de rendez-vous, modèle de données
config:
  theme: base
  fontFamily: -apple-system, BlinkMacSystemFont, Segoe UI, Noto Sans, Helvetica, Arial, sans-serif
  themeVariables:
    fontFamily: -apple-system, BlinkMacSystemFont, Segoe UI, Noto Sans, Helvetica, Arial, sans-serif
    fontSize: 15px
    primaryColor: "#e2e8f0"
    primaryTextColor: "#0f172a"
    primaryBorderColor: "#64748b"
    lineColor: "#64748b"
    textColor: "#64748b"
    edgeLabelBackground: "#ffffff"
    tertiaryColor: "#ffffff"
    rowOdd: "#ffffff"
    rowEven: "#f8fafc"
---
erDiagram
    direction LR

    utilisateurs ||..o| clients : "possède"
    utilisateurs ||..o| entreprises : "possède"
    entreprises ||..o{ services : "publie"
    categories ||..o{ services : "regroupe"
    entreprises ||..o{ disponibilites : "ouvre"
    entreprises ||..o{ indisponibilites : "bloque"
    clients ||..o{ rendez_vous : "réserve"
    services ||..o{ rendez_vous : "porte sur"
    rendez_vous ||..o| avis : "reçoit"
    utilisateurs ||..o{ notifications : "reçoit"
    rendez_vous ||..o{ notifications : "déclenche"

    utilisateurs {
        int id PK
        varchar(255) courriel UK
        varchar(255) motDePasse
        enum role
        tinyint(1) actif
        tinyint(1) desactiveParAdmin
        datetime createdAt
        datetime updatedAt
    }

    clients {
        int id PK
        int userId FK, UK
        varchar(100) prenom
        varchar(100) nom
        varchar(10) telephone "facultatif"
        varchar(255) adresse "facultatif"
        decimal(9,6) latitude "facultatif"
        decimal(9,6) longitude "facultatif"
        datetime createdAt
        datetime updatedAt
    }

    entreprises {
        int id PK
        int userId FK, UK
        varchar(150) nom
        varchar(255) adresse
        varchar(10) telephone
        text description "facultatif"
        varchar(255) siteWeb "facultatif"
        varchar(255) logo "facultatif"
        decimal(9,6) latitude
        decimal(9,6) longitude
        int delaiReservation "minutes"
        int delaiAnnulation "minutes"
        datetime createdAt
        datetime updatedAt
    }

    categories {
        int id PK
        varchar(100) nom UK
        tinyint(1) actif
        datetime createdAt
        datetime updatedAt
    }

    services {
        int id PK
        int entrepriseId FK
        int categorieId FK
        varchar(150) nom
        text description "facultatif"
        decimal(8,2) prix
        int duree "minutes"
        tinyint(1) actif
        datetime createdAt
        datetime updatedAt
    }

    disponibilites {
        int id PK
        int entrepriseId FK
        tinyint(4) jourSemaine "0 = dimanche, 6 = samedi"
        time heureDebut
        time heureFin
        datetime createdAt
        datetime updatedAt
    }

    indisponibilites {
        int id PK
        int entrepriseId FK
        datetime debut
        datetime fin
        varchar(150) motif "facultatif"
        datetime createdAt
        datetime updatedAt
    }

    rendez_vous {
        int id PK
        int clientId FK
        int serviceId FK
        datetime debut
        datetime fin "début + durée du service"
        enum statut "confirme, annule, termine"
        datetime createdAt
        datetime updatedAt
    }

    avis {
        int id PK
        int rendezVousId FK, UK
        int note "1 à 5"
        text commentaire "facultatif"
        tinyint(1) actif
        datetime createdAt
        datetime updatedAt
    }

    notifications {
        int id PK
        int userId FK
        int rendezVousId FK
        enum type "reservation, annulation"
        varchar(255) message
        tinyint(1) lue
        datetime createdAt
        datetime updatedAt
    }
```

## Démarrage avec Docker

Docker Compose lance toute l’application sans installer Node.js ni MariaDB. Au premier démarrage, la base importe `bd/gestion-rdv.sql`, l’API Express s’y connecte et nginx sert l’interface compilée en transmettant les requêtes `/api` à l’API.

```sh
docker compose up --build
```

Ouvrir ensuite `http://127.0.0.1:8080` et se connecter avec un des comptes de démonstration. La variable `WEB_PORT` change le port, par exemple `WEB_PORT=8081 docker compose up --build`. Le mot de passe de la base et la clé JWT ont des valeurs de démonstration, que `DB_PASSWORD` et `JWT_SECRET` remplacent ; `DB_PASSWORD` doit être défini avant le premier démarrage, car la base garde le mot de passe de sa création. La commande `docker compose down -v` supprime la base pour repartir de l’export de démonstration.

## Installation

### Prérequis

- Node.js **26.13.1 LTS** avec npm. Avec nvm, exécuter `nvm install` puis `nvm use` à la racine du dépôt pour charger la version indiquée dans `.nvmrc`.
- Un serveur MariaDB local.
- Un accès Internet : l’inscription et le changement d’adresse appellent Nominatim (OpenStreetMap).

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

L’API écoute sur `http://127.0.0.1:3000`. Au démarrage, elle crée les tables manquantes. Sans importer `bd/gestion-rdv.sql`, la commande `npm run seed` ajoute les comptes, les catégories, les services, les heures d’ouverture, les rendez-vous et les avis de démonstration. Elle peut être relancée sans créer de doublons.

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
| ent4@example.com à ent30@example.com | Entreprise | 27 autres entreprises, décrites dans `Backend/seeders/entreprises.js` |
| admin@example.com | Administrateur | Rôle attribué directement dans la base de données |
| inactif@example.com | Client | Compte désactivé par l’administrateur : la connexion est refusée (403) et il ne peut pas se réactiver lui-même |

Chaque entreprise offre deux ou trois services et a des heures d’ouverture chaque semaine. Douze entreprises offrent un changement d’huile, de Québec à Montréal, et le Garage Saint-Roch offre aussi une coupe homme, hors de son secteur habituel.

Il y a 30 entreprises pour présenter la recherche et le rayon avec une liste réaliste. Vingt sont à moins de 25 km de Québec. Les dix autres sont de plus en plus loin : Saint-Georges, Victoriaville, Trois-Rivières, Drummondville, Sherbrooke, Rivière-du-Loup, Montréal, Longueuil et Laval.

Treize rendez-vous des deux clients, dans les trois premières entreprises, couvrent les trois statuts : confirmé, annulé et terminé. Quatre rendez-vous terminés ont un avis, dont un que l’administrateur a désactivé. Les dates sont calculées à partir du jour où `npm run seed` est lancé : les rendez-vous terminés sont passés, et les rendez-vous confirmés sont à venir. Dans l’exportation `bd/gestion-rdv.sql`, ces dates sont fixes (du 20 novembre au 22 décembre 2026) : une fois leur fin passée, les rendez-vous confirmés deviennent terminés à la première lecture des rendez-vous. Pour des dates à jour, créer une base vide et lancer `npm run seed`.
`sed` garde l’exportation importable par les versions plus anciennes de MariaDB : il retire la première ligne « sandbox mode », que leur client ne comprend pas, et les noms `1`, `2`, etc. que MariaDB 12 donne aux clés étrangères de chaque table, car ces versions refusent deux contraintes du même nom dans une base.

## Ajout final :

Objectif : Un client peut avoir des entreprises favorites

En clair : 

1 : AJouter une entreprise à ses favoris
En tant que client, je veux ajouter une entreprise à mes favoris afin de la retrouver facilement ultérieurement

Donc : à partir de la page de l'entreprise, un client peut ajouter celle-ci en favoris.
Un indicateur visuel est mis à jour immédiatement ap'rès l'ajout, sans rechargement de la page.
Une même entreprise ne peut pas être ajoutée plus qu'une fois aux favoris d'un même client.
Seule les entreprises actives peuvent être ajoutées aux favoris

2 : Retirer une entreprise de ses favoris

En tant que client, je veux retirer une entreprise de mes favoris afin de maintenir ma liste d'entreprises à jour

Le client peut retirer une entreprise de ses favoris à partir de la page de cette entreprise. (Le même emplacement que pour l'ajout)

Aussi : Peut retirer l'entreprise de ses favoris à partir de la liste de ses favoris.

3 : Filtrer par ses entreprises favorites

En tant que client, je veux filtrer les résultats de recherche de services afin d'accéder rapidement aux entreprises qui m'intéressent.

Donc, un filtre permettant d'afficher uniquement les services offerts par les entreprises favorites est offert dans l'interface recherche.

Le filtre est uniquement accessible aux clients authentifiées.

Lorsque filtre activé/désactivé , si activé uniquement les services offerts par les entreprises favorites du client authentifié sont affichés.

Le filtre doit rester fonctionnel avec tout le reste.

Les services désactivées / entreprises désactivées ne doivent pas être prise en compte / être afficher.
