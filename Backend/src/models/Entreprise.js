import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

const Entreprise = sequelize.define(
  'Entreprise',
  {
    nom: { type: DataTypes.STRING(150), allowNull: false },
    adresse: { type: DataTypes.STRING(255), allowNull: false },
    telephone: { type: DataTypes.STRING(10), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    siteWeb: { type: DataTypes.STRING(255), allowNull: true },
    // Nom du fichier dans uploads/logos, choisi par le serveur.
    logo: { type: DataTypes.STRING(255), allowNull: true },
    // Trouvées par Nominatim à partir de l’adresse, jamais saisies par l’utilisateur.
    latitude: { type: DataTypes.DECIMAL(9, 6), allowNull: false },
    longitude: { type: DataTypes.DECIMAL(9, 6), allowNull: false },
  },
  { tableName: 'entreprises' },
)

export default Entreprise
