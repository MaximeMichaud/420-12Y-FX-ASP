import { Op } from 'sequelize'
import { Client, RendezVous, Service } from '../models/index.js'
import { decrire, notifier } from './notifications.js'

// Un rendez-vous confirmé dont la fin est passée devient terminé. Un rendez-vous annulé reste annulé.
// Aucune tâche planifiée : les routes appellent cette fonction avant de lire ou de changer un rendez-vous.
export function terminerEchus() {
  return RendezVous.update(
    { statut: 'termine' },
    { where: { statut: 'confirme', fin: { [Op.lt]: new Date() } } },
  )
}

// Les rendez-vous confirmés d’une entreprise, avec ce qu’il faut pour avertir leur client.
export function confirmesDe(entrepriseId, where, transaction) {
  return RendezVous.findAll({
    where: { statut: 'confirme', ...where },
    include: [
      // Le where sur le service ne garde que les rendez-vous de cette entreprise.
      { model: Service, as: 'service', attributes: ['nom'], where: { entrepriseId } },
      { model: Client, as: 'client', attributes: ['userId'] },
    ],
    transaction,
  })
}

// L’entreprise n’est plus disponible : ces rendez-vous sont annulés et chaque client est averti dans sa cloche.
export async function annulerTous(entreprise, rendezVous, transaction) {
  for (const rdv of rendezVous) {
    await rdv.update({ statut: 'annule' }, { transaction })
    const message = `${entreprise.nom} a annulé votre rendez-vous : ${decrire(rdv.service.nom, rdv.debut)}.`
    await notifier(rdv.client.userId, 'annulation', message, rdv.id, transaction)
  }
}
