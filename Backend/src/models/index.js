import sequelize from '../config/database.js'
import User from './User.js'
import Entreprise from './Entreprise.js'

User.hasOne(Entreprise, {
  as: 'entreprise',
  foreignKey: { name: 'userId', allowNull: false, unique: true },
  onDelete: 'RESTRICT',
})
Entreprise.belongsTo(User, { as: 'utilisateur', foreignKey: 'userId' })

export { sequelize, User, Entreprise }
