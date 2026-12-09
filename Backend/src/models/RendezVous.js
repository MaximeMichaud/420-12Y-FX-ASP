import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

// Un rendez-vous porte sur un seul service. Le serveur calcule la fin : début + durée du service.
// Il est confirmé dès la réservation : l’entreprise n’a rien à approuver.
const RendezVous = sequelize.define(
  'RendezVous',
  {
    debut: { type: DataTypes.DATE, allowNull: false },
    fin: { type: DataTypes.DATE, allowNull: false },
    statut: {
      type: DataTypes.ENUM('confirme', 'annule', 'termine'),
      allowNull: false,
      defaultValue: 'confirme',
    },
  },
  { tableName: 'rendez_vous' },
)

export default RendezVous
