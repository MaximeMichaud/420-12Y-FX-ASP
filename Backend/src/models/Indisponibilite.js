import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

// Une période bloquée, par exemple des vacances : aucun créneau n’y est offert.
const Indisponibilite = sequelize.define(
  'Indisponibilite',
  {
    debut: { type: DataTypes.DATE, allowNull: false },
    fin: { type: DataTypes.DATE, allowNull: false },
    motif: { type: DataTypes.STRING(150), allowNull: true },
  },
  { tableName: 'indisponibilites' },
)

export default Indisponibilite
