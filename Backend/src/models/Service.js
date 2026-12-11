import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

const Service = sequelize.define(
  'Service',
  {
    nom: { type: DataTypes.STRING(150), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    prix: { type: DataTypes.DECIMAL(8, 2), allowNull: false },
    // Durée en minutes : 45 min par défaut.
    duree: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 45 },
    actif: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  { tableName: 'services' },
)

export default Service
