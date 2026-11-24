import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

const Entreprise = sequelize.define(
  'Entreprise',
  {
    nom: { type: DataTypes.STRING(150), allowNull: false },
    adresse: { type: DataTypes.STRING(255), allowNull: false },
    telephone: { type: DataTypes.STRING(10), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
  },
  { tableName: 'entreprises' },
)

export default Entreprise
