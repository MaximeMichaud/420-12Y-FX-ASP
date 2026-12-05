import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

// Une plage d’ouverture qui revient chaque semaine, par exemple le mardi de 9 h à 12 h.
const Disponibilite = sequelize.define(
  'Disponibilite',
  {
    // 0 = dimanche, 1 = lundi, …, 6 = samedi, comme getDay() en JavaScript.
    jourSemaine: { type: DataTypes.TINYINT, allowNull: false },
    heureDebut: { type: DataTypes.TIME, allowNull: false },
    heureFin: { type: DataTypes.TIME, allowNull: false },
  },
  { tableName: 'disponibilites' },
)

export default Disponibilite
