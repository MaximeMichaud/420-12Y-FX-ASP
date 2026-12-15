import sequelize from '../config/database.js'
import User from './User.js'
import Client from './Client.js'
import Entreprise from './Entreprise.js'
import Categorie from './Categorie.js'
import Service from './Service.js'
import Disponibilite from './Disponibilite.js'
import Indisponibilite from './Indisponibilite.js'
import RendezVous from './RendezVous.js'
import Notification from './Notification.js'
import Avis from './Avis.js'
import Favoris from './Favoris.js'

// Un compte a au plus une fiche : client ou entreprise selon son rôle. L’admin n’en a pas.
User.hasOne(Client, {
  as: 'client',
  foreignKey: { name: 'userId', allowNull: false, unique: true },
  onDelete: 'RESTRICT',
})
Client.belongsTo(User, { as: 'utilisateur', foreignKey: 'userId' })

User.hasOne(Entreprise, {
  as: 'entreprise',
  foreignKey: { name: 'userId', allowNull: false, unique: true },
  onDelete: 'RESTRICT',
})
Entreprise.belongsTo(User, { as: 'utilisateur', foreignKey: 'userId' })

// Chaque service appartient à une entreprise et à une seule catégorie.
Entreprise.hasMany(Service, { as: 'services', foreignKey: { name: 'entrepriseId', allowNull: false }, onDelete: 'RESTRICT' })
Service.belongsTo(Entreprise, { as: 'entreprise', foreignKey: 'entrepriseId' })

Categorie.hasMany(Service, { as: 'services', foreignKey: { name: 'categorieId', allowNull: false }, onDelete: 'RESTRICT' })
Service.belongsTo(Categorie, { as: 'categorie', foreignKey: 'categorieId' })

/*
Favoris.hasMany(Service, { as: 'services', foreignKey: { name: 'favorisId', allowNull: false }, onDelete: 'RESTRICT' })
Service.belongsTo(Favoris, { as: 'favoris', foreignKey: 'favorisId' })
*/

Client.hasMany(Favoris, { as: 'favoris', foreignKey: 'clientId', onDelete: 'CASCADE' })
Favoris.belongsTo(Client, { as: 'client', foreignKey: 'clientId' })
Entreprise.hasMany(Favoris, { as: 'favoris', foreignKey: 'entrepriseId', onDelete: 'CASCADE' })
Favoris.belongsTo(Entreprise, { as: 'entreprise', foreignKey: 'entrepriseId' })

// Un seul horaire par entreprise : ses plages d’ouverture de la semaine.
Entreprise.hasMany(Disponibilite, { as: 'disponibilites', foreignKey: { name: 'entrepriseId', allowNull: false }, onDelete: 'RESTRICT' })
Disponibilite.belongsTo(Entreprise, { as: 'entreprise', foreignKey: 'entrepriseId' })

// Les périodes bloquées de l’entreprise, comme ses vacances.
Entreprise.hasMany(Indisponibilite, { as: 'indisponibilites', foreignKey: { name: 'entrepriseId', allowNull: false }, onDelete: 'RESTRICT' })
Indisponibilite.belongsTo(Entreprise, { as: 'entreprise', foreignKey: 'entrepriseId' })

// Le client réserve un service ; l’entreprise se retrouve par le service : client → rendez-vous → service → entreprise.
Client.hasMany(RendezVous, { as: 'rendezVous', foreignKey: { name: 'clientId', allowNull: false }, onDelete: 'RESTRICT' })
RendezVous.belongsTo(Client, { as: 'client', foreignKey: 'clientId' })

Service.hasMany(RendezVous, { as: 'rendezVous', foreignKey: { name: 'serviceId', allowNull: false }, onDelete: 'RESTRICT' })
RendezVous.belongsTo(Service, { as: 'service', foreignKey: 'serviceId' })

// Une notification appartient au compte averti et renvoie au rendez-vous dont elle parle.
User.hasMany(Notification, { as: 'notifications', foreignKey: { name: 'userId', allowNull: false }, onDelete: 'RESTRICT' })
Notification.belongsTo(User, { as: 'utilisateur', foreignKey: 'userId' })

RendezVous.hasMany(Notification, { as: 'notifications', foreignKey: { name: 'rendezVousId', allowNull: false }, onDelete: 'RESTRICT' })
Notification.belongsTo(RendezVous, { as: 'rendezVous', foreignKey: 'rendezVousId' })

// Un seul avis par rendez-vous (unique). Son service se retrouve par le rendez-vous : avis → rendez-vous → service.
RendezVous.hasOne(Avis, { as: 'avis', foreignKey: { name: 'rendezVousId', allowNull: false, unique: true }, onDelete: 'RESTRICT' })
Avis.belongsTo(RendezVous, { as: 'rendezVous', foreignKey: 'rendezVousId' })

export { sequelize, User, Client, Entreprise, Categorie, Service, Disponibilite, Indisponibilite, RendezVous, Notification, Avis, Favoris }
