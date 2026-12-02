import sequelize from '../config/database.js'
import User from './User.js'
import Client from './Client.js'
import Entreprise from './Entreprise.js'
import Categorie from './Categorie.js'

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

export { sequelize, User, Client, Entreprise, Categorie }
