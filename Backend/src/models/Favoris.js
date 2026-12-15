import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

const Favoris = sequelize.define(
  'Favoris',
  {
    clientId: { type: DataTypes.INTEGER, primaryKey: true, allowNull: false },
    entrepriseId: { type: DataTypes.INTEGER, primaryKey: true, allowNull: false },
    /*
    nom: { type: DataTypes.STRING(100), allowNull: false, unique: true },
    actif: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    */
  },
  /*
  { tableName: 'favoris' },
  */
  { tableName: 'entreprises_favorites', timestamps: false },
)

export default Favoris
