import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

// L’appréciation d’un client sur le service d’un rendez-vous terminé : une note de 1 à 5 et un commentaire facultatif.
const Avis = sequelize.define(
  'Avis',
  {
    note: { type: DataTypes.INTEGER, allowNull: false },
    commentaire: { type: DataTypes.TEXT, allowNull: true },
    // false : masqué par l’administrateur. Le texte reste dans la base.
    actif: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  { tableName: 'avis' },
)

export default Avis
