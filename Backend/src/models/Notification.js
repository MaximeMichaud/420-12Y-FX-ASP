import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

// Une alerte pour un compte, affichée dans sa cloche : une nouvelle réservation ou une annulation.
const Notification = sequelize.define(
  'Notification',
  {
    type: { type: DataTypes.ENUM('reservation', 'annulation'), allowNull: false },
    message: { type: DataTypes.STRING, allowNull: false },
    lue: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  },
  { tableName: 'notifications' },
)

export default Notification
