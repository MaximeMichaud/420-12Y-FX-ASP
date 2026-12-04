import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

const Service = sequelize.define(
  'Service',
  {
    nom: { type: DataTypes.STRING(150), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    prix: { type: DataTypes.DECIMAL(8, 2), allowNull: false },
    // Durée et délais en minutes : 45 min, 4 h et 2 h par défaut.
    duree: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 45 },
    delaiReservation: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 240 },
    delaiAnnulation: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 120 },
    actif: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  { tableName: 'services' },
)

export default Service
