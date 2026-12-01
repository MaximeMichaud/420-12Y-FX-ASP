import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

export const ROLES = ['client', 'entreprise', 'admin']

const User = sequelize.define(
  'User',
  {
    prenom: { type: DataTypes.STRING(100), allowNull: false },
    nom: { type: DataTypes.STRING(100), allowNull: false },
    courriel: { type: DataTypes.STRING(255), allowNull: false, unique: true },
    motDePasse: { type: DataTypes.STRING(255), allowNull: false },
    role: { type: DataTypes.ENUM(...ROLES), allowNull: false, defaultValue: 'client' },
    actif: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  {
    tableName: 'utilisateurs',
    // Le hash bcrypt n’est chargé que par les routes qui doivent le comparer.
    defaultScope: { attributes: { exclude: ['motDePasse'] } },
    scopes: { avecMotDePasse: {} },
  },
)

User.prototype.toJSON = function toJSON() {
  const valeurs = { ...this.get() }
  delete valeurs.motDePasse
  return valeurs
}

export default User
