import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

const Categorie = sequelize.define(
  'Categorie',
  {
    nom: { type: DataTypes.STRING(100), allowNull: false, unique: true },
    actif: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  { tableName: 'categories' },
)

export default Categorie
