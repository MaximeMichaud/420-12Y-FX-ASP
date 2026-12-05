import sequelize from '../config/database.js'
import User from './User.js'
import Client from './Client.js'
import Entreprise from './Entreprise.js'
import Categorie from './Categorie.js'
import Service from './Service.js'
import Disponibilite from './Disponibilite.js'
import Indisponibilite from './Indisponibilite.js'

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

// Un seul horaire par entreprise : ses plages d’ouverture de la semaine.
Entreprise.hasMany(Disponibilite, { as: 'disponibilites', foreignKey: { name: 'entrepriseId', allowNull: false }, onDelete: 'RESTRICT' })
Disponibilite.belongsTo(Entreprise, { as: 'entreprise', foreignKey: 'entrepriseId' })

// Les périodes bloquées de l’entreprise, comme ses vacances.
Entreprise.hasMany(Indisponibilite, { as: 'indisponibilites', foreignKey: { name: 'entrepriseId', allowNull: false }, onDelete: 'RESTRICT' })
Indisponibilite.belongsTo(Entreprise, { as: 'entreprise', foreignKey: 'entrepriseId' })

export { sequelize, User, Client, Entreprise, Categorie, Service, Disponibilite, Indisponibilite }
