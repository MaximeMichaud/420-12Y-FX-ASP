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
    // Délais en minutes, les mêmes pour tous les services de l’entreprise : 4 h pour réserver et 2 h pour annuler, par défaut.
    delaiReservation: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 240 },
    delaiAnnulation: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 120 },
  },
  { tableName: 'entreprises' },
)

export default Entreprise
