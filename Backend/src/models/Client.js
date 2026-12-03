import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

const Client = sequelize.define(
  'Client',
  {
    prenom: { type: DataTypes.STRING(100), allowNull: false },
    nom: { type: DataTypes.STRING(100), allowNull: false },
    telephone: { type: DataTypes.STRING(10), allowNull: true },
    adresse: { type: DataTypes.STRING(255), allowNull: true },
    // Trouvées par Nominatim à partir de l’adresse ; elles servent à calculer la distance des entreprises.
    latitude: { type: DataTypes.DECIMAL(9, 6), allowNull: true },
    longitude: { type: DataTypes.DECIMAL(9, 6), allowNull: true },
  },
  { tableName: 'clients' },
)

export default Client
