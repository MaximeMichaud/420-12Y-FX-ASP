import { Router } from 'express'
import { Op } from 'sequelize'
import { sequelize, Avis, Client, Disponibilite, Entreprise, RendezVous, Service } from '../models/index.js'
import { authentifier, autoriser } from '../middlewares/auth.js'
import { clientConnecte, entrepriseConnectee } from '../utils/comptes.js'
import { MINUTE, aHeure, periodesOccupees, serviceOffert } from '../utils/creneaux.js'
import HttpError from '../utils/HttpError.js'
import { decrire, notifier } from '../utils/notifications.js'
import { terminerEchus } from '../utils/statuts.js'
import { estVide, lireIdentifiant, rejeterInvalides } from '../utils/validation.js'

const router = Router()

const OBLIGATOIRE = 'Ce champ est obligatoire.'

// 1440 minutes s’affichent « 24 h » ; 90 minutes restent « 90 min ».
const duree = (minutes) => (minutes % 60 === 0 ? `${minutes / 60} h` : `${minutes} min`)

// Seul un client réserve. Un rendez-vous porte sur un seul service : huile et pneus font deux réservations.
router.post('/', authentifier, autoriser('client'), async (req, res) => {
  const { serviceId, debut } = req.body ?? {}
  const date = typeof debut === 'string' ? new Date(debut) : null
  rejeterInvalides({
    serviceId: estVide(serviceId) ? OBLIGATOIRE : Number.isInteger(serviceId) ? null : 'Un seul service par rendez-vous.',
    debut: estVide(debut) ? OBLIGATOIRE : date && !Number.isNaN(date.getTime()) ? null : 'Date invalide.',
  })
  // L’écran n’offre que des créneaux valides, mais n’importe qui peut appeler l’API directement : le serveur revérifie tout.
  const service = await serviceOffert(serviceId)
  // Le client choisit le début ; le serveur calcule la fin avec la durée du service, sans se fier au navigateur.
  const fin = new Date(date.getTime() + service.duree * MINUTE)
  const plages = await Disponibilite.findAll({ where: { entrepriseId: service.entrepriseId, jourSemaine: date.getDay() } })
  let erreur = null
  if (date.getMinutes() % 15 !== 0 || date.getSeconds() !== 0 || date.getMilliseconds() !== 0) {
    erreur = 'L’heure doit tomber au quart d’heure : 00, 15, 30 ou 45 minutes.'
  } else if (date.getTime() < Date.now() + service.entreprise.delaiReservation * MINUTE) {
    erreur = `Cette entreprise prend les réservations au moins ${duree(service.entreprise.delaiReservation)} à l’avance.`
  } else if (!plages.some((plage) => aHeure(date, plage.heureDebut) <= date.getTime() && fin.getTime() <= aHeure(date, plage.heureFin))) {
    erreur = 'Ce moment est en dehors des heures d’ouverture.'
  }
  rejeterInvalides({ debut: erreur })

  const client = await clientConnecte(req)
  const rendezVous = await sequelize.transaction(async (transaction) => {
    // Verrou sur l’entreprise, commune à tous ses services : deux réservations simultanées chez elle passent l’une après l’autre.
    // Si leurs heures se chevauchent, la deuxième voit le rendez-vous de la première et reçoit 409.
    const entreprise = await Entreprise.findByPk(service.entrepriseId, { lock: transaction.LOCK.UPDATE, transaction })
    const occupees = await periodesOccupees(service.entrepriseId, date, fin, transaction)
    if (occupees.length > 0) throw new HttpError(409, 'Ce créneau n’est plus libre. Choisissez-en un autre.')
    const cree = await RendezVous.create({ clientId: client.id, serviceId: service.id, debut: date, fin }, { transaction })
    // L’entreprise est avertie dans sa cloche. Dans la même transaction : pas de rendez-vous sans son alerte.
    const message = `Nouveau rendez-vous : ${decrire(service.nom, date)}, avec ${client.prenom} ${client.nom}.`
    await notifier(entreprise.userId, 'reservation', message, cree.id, transaction)
    return cree
  })
  res.status(201).json(rendezVous)
})

// Ce qui accompagne chaque rendez-vous : le service, l’entreprise avec son adresse, et le nom du client.
const SERVICE_ET_ENTREPRISE = {
  model: Service,
  as: 'service',
  attributes: ['id', 'nom', 'prix', 'duree'],
  include: { model: Entreprise, as: 'entreprise', attributes: ['id', 'userId', 'nom', 'adresse', 'delaiAnnulation'] },
}
const CLIENT = { model: Client, as: 'client', attributes: ['id', 'userId', 'prenom', 'nom'] }

// Le compte vient du jeton : un client ne voit que ses rendez-vous, une entreprise que ceux de ses services.
// À venir : la fin n’est pas passée, les plus proches d’abord. Passés : les plus récents d’abord.
router.get('/miens', authentifier, autoriser('client', 'entreprise'), async (req, res) => {
  const { periode } = req.query
  rejeterInvalides({ periode: ['avenir', 'passe'].includes(periode) ? null : 'Valeur attendue : avenir ou passe.' })
  await terminerEchus()
  const maintenant = new Date()
  const where = { fin: periode === 'avenir' ? { [Op.gte]: maintenant } : { [Op.lt]: maintenant } }
  const service = { ...SERVICE_ET_ENTREPRISE }
  const include = [service, CLIENT]
  if (req.utilisateur.role === 'client') {
    where.clientId = (await clientConnecte(req)).id
    // Le client retrouve son avis sur chaque rendez-vous terminé, même masqué par l’administrateur.
    include.push({ model: Avis, as: 'avis', attributes: ['id', 'note', 'commentaire', 'actif'] })
  } else {
    // Le where sur le service ne garde que les rendez-vous de cette entreprise.
    service.where = { entrepriseId: (await entrepriseConnectee(req)).id }
  }
  const rendezVous = await RendezVous.findAll({
    where,
    include,
    order: [['debut', periode === 'avenir' ? 'ASC' : 'DESC']],
  })
  res.json(rendezVous)
})

// Un rendez-vous avec son service, son entreprise et son client ; 404 s’il n’existe pas.
async function trouverRendezVous(id) {
  const rendezVous = await RendezVous.findByPk(lireIdentifiant(id, 'Rendez-vous introuvable.'), {
    include: [SERVICE_ET_ENTREPRISE, CLIENT],
  })
  if (!rendezVous) throw new HttpError(404, 'Rendez-vous introuvable.')
  return rendezVous
}

// Dit si le compte connecté est le client ou l’entreprise de ce rendez-vous ; null s’il ne le concerne pas.
async function partieConcernee(req, rendezVous) {
  if (req.utilisateur.role === 'client') {
    const client = await clientConnecte(req)
    return rendezVous.clientId === client.id ? 'client' : null
  }
  if (req.utilisateur.role === 'entreprise') {
    const entreprise = await entrepriseConnectee(req)
    return rendezVous.service.entreprise.id === entreprise.id ? 'entreprise' : null
  }
  return null
}

// Permis au client du rendez-vous, à son entreprise et à l’administrateur ; 403 pour tout autre compte.
router.get('/:id', authentifier, async (req, res) => {
  await terminerEchus()
  const rendezVous = await trouverRendezVous(req.params.id)
  if (req.utilisateur.role !== 'admin' && !(await partieConcernee(req, rendezVous))) {
    throw new HttpError(403, 'Ce rendez-vous ne vous concerne pas.')
  }
  res.json(rendezVous)
})

// Le client annule un rendez-vous confirmé, avant son début et dans le délai d’annulation.
// L’entreprise peut toujours annuler, même un rendez-vous terminé : un client absent ne compte alors plus dans ses revenus.
router.patch('/:id/annuler', authentifier, autoriser('client', 'entreprise'), async (req, res) => {
  await terminerEchus()
  const rendezVous = await trouverRendezVous(req.params.id)
  const partie = await partieConcernee(req, rendezVous)
  if (!partie) throw new HttpError(403, 'Ce rendez-vous ne vous concerne pas.')
  if (rendezVous.statut === 'annule') throw new HttpError(409, 'Ce rendez-vous est déjà annulé.')
  if (partie === 'client') {
    if (rendezVous.statut === 'termine') throw new HttpError(409, 'Ce rendez-vous est déjà terminé.')
    const debut = rendezVous.debut.getTime()
    if (debut <= Date.now()) throw new HttpError(409, 'Ce rendez-vous est déjà commencé.')
    // Délai de 120 minutes et rendez-vous à 16 h : le client annule jusqu’à 14 h.
    const delai = rendezVous.service.entreprise.delaiAnnulation
    if (Date.now() > debut - delai * MINUTE) {
      throw new HttpError(422, `Cette entreprise accepte les annulations au moins ${duree(delai)} à l’avance.`)
    }
  }
  await rendezVous.update({ statut: 'annule' })
  // L’autre partie est avertie dans sa cloche : l’entreprise si le client annule, le client si l’entreprise annule.
  const { service, client } = rendezVous
  const description = decrire(service.nom, rendezVous.debut)
  if (partie === 'client') {
    await notifier(service.entreprise.userId, 'annulation', `${client.prenom} ${client.nom} a annulé son rendez-vous : ${description}.`, rendezVous.id)
  } else {
    await notifier(client.userId, 'annulation', `${service.entreprise.nom} a annulé votre rendez-vous : ${description}.`, rendezVous.id)
  }
  res.json(rendezVous)
})

export default router
