import { Op } from 'sequelize'
import { RendezVous } from '../models/index.js'

// Un rendez-vous confirmé dont la fin est passée devient terminé. Un rendez-vous annulé reste annulé.
// Aucune tâche planifiée : les routes appellent cette fonction avant de lire ou de changer un rendez-vous.
export function terminerEchus() {
  return RendezVous.update(
    { statut: 'termine' },
    { where: { statut: 'confirme', fin: { [Op.lt]: new Date() } } },
  )
}
