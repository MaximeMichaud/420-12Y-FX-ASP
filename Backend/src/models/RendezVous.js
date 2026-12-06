import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

// Un rendez-vous porte sur un seul service. Le serveur calcule la fin : début + durée du service.
const RendezVous = sequelize.define(
  'RendezVous',
  {
    debut: { type: DataTypes.DATE, allowNull: false },
    fin: { type: DataTypes.DATE, allowNull: false },
    statut: {
      type: DataTypes.ENUM('en_attente', 'confirme', 'annule', 'termine'),
      allowNull: false,
      defaultValue: 'en_attente',
    },
  },
  { tableName: 'rendez_vous' },
)

export default RendezVous
