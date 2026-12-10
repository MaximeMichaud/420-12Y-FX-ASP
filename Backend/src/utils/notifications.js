import { Notification } from '../models/index.js'

const JOUR = new Intl.DateTimeFormat('fr-CA', { weekday: 'long', day: 'numeric', month: 'long' })

// « Changement d’huile, mardi 15 décembre à 9 h 30 » : ce qui identifie le rendez-vous dans le message.
// L’heure est celle du Québec (fuseau fixé dans server.js).
export function decrire(nomService, debut) {
  const minutes = debut.getMinutes() === 0 ? '' : ` ${debut.getMinutes()}`
  return `${nomService}, ${JOUR.format(debut)} à ${debut.getHours()} h${minutes}`
}

// Une notification est une ligne pour un seul compte : sa cloche la lit, aucun autre compte ne la voit.
export const notifier = (userId, type, message, rendezVousId, transaction) =>
  Notification.create({ userId, type, message, rendezVousId }, { transaction })
