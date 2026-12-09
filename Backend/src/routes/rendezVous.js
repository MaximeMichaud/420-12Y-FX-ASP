import { Router } from 'express'
import { Op } from 'sequelize'
import { sequelize, Client, Disponibilite, Entreprise, RendezVous, Service } from '../models/index.js'
import { authentifier, autoriser } from '../middlewares/auth.js'
import { clientConnecte, entrepriseConnectee } from '../utils/comptes.js'
import { MINUTE, aHeure, periodesOccupees, serviceOffert } from '../utils/creneaux.js'
import HttpError from '../utils/HttpError.js'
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
  } else if (date.getTime() < Date.now() + service.delaiReservation * MINUTE) {
    erreur = `Ce service se réserve au moins ${duree(service.delaiReservation)} à l’avance.`
  } else if (!plages.some((plage) => aHeure(date, plage.heureDebut) <= date.getTime() && fin.getTime() <= aHeure(date, plage.heureFin))) {
    erreur = 'Ce moment est en dehors des heures d’ouverture.'
  }
  rejeterInvalides({ debut: erreur })

  const client = await clientConnecte(req)
  const rendezVous = await sequelize.transaction(async (transaction) => {
    // Verrou sur l’entreprise, commune à tous ses services : deux réservations simultanées chez elle passent l’une après l’autre.
    // Si leurs heures se chevauchent, la deuxième voit le rendez-vous de la première et reçoit 409.
    await Entreprise.findByPk(service.entrepriseId, { lock: transaction.LOCK.UPDATE, transaction })
    const occupees = await periodesOccupees(service.entrepriseId, date, fin, transaction)
    if (occupees.length > 0) throw new HttpError(409, 'Ce créneau n’est plus libre. Choisissez-en un autre.')
    return RendezVous.create({ clientId: client.id, serviceId: service.id, debut: date, fin }, { transaction })
  })
  res.status(201).json(rendezVous)
})

// Ce que le client voit de chaque rendez-vous : le service, et l’entreprise avec son adresse.
const SERVICE_ET_ENTREPRISE = {
  model: Service,
  as: 'service',
  attributes: ['id', 'nom', 'prix', 'duree', 'delaiAnnulation'],
  include: { model: Entreprise, as: 'entreprise', attributes: ['id', 'nom', 'adresse'] },
}

// Le client vient du jeton : il ne voit que ses propres rendez-vous.
// À venir : la fin n’est pas passée, les plus proches d’abord. Passés : les plus récents d’abord.
router.get('/miens', authentifier, autoriser('client'), async (req, res) => {
  const { periode } = req.query
  rejeterInvalides({ periode: ['avenir', 'passe'].includes(periode) ? null : 'Valeur attendue : avenir ou passe.' })
  await terminerEchus()
  const client = await clientConnecte(req)
  const maintenant = new Date()
  const rendezVous = await RendezVous.findAll({
    where: { clientId: client.id, fin: periode === 'avenir' ? { [Op.gte]: maintenant } : { [Op.lt]: maintenant } },
    include: SERVICE_ET_ENTREPRISE,
    order: [['debut', periode === 'avenir' ? 'ASC' : 'DESC']],
  })
  res.json(rendezVous)
})

// Un rendez-vous avec son service, son entreprise et son client ; 404 s’il n’existe pas.
async function trouverRendezVous(id) {
  const rendezVous = await RendezVous.findByPk(lireIdentifiant(id, 'Rendez-vous introuvable.'), {
    include: [SERVICE_ET_ENTREPRISE, { model: Client, as: 'client', attributes: ['id', 'prenom', 'nom'] }],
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

// Seul un rendez-vous en attente s’annule, avant son début, par son client ou par son entreprise.
// Le délai d’annulation du service ne vaut que pour le client : l’entreprise peut annuler jusqu’au début.
router.patch('/:id/annuler', authentifier, autoriser('client', 'entreprise'), async (req, res) => {
  await terminerEchus()
  const rendezVous = await trouverRendezVous(req.params.id)
  const partie = await partieConcernee(req, rendezVous)
  if (!partie) throw new HttpError(403, 'Ce rendez-vous ne vous concerne pas.')
  if (rendezVous.statut !== 'en_attente') throw new HttpError(409, 'Seul un rendez-vous en attente peut être annulé.')
  const debut = rendezVous.debut.getTime()
  if (debut <= Date.now()) throw new HttpError(409, 'Ce rendez-vous est déjà commencé.')
  // Délai de 120 minutes et rendez-vous à 16 h : le client annule jusqu’à 14 h.
  const delai = rendezVous.service.delaiAnnulation
  if (partie === 'client' && Date.now() > debut - delai * MINUTE) {
    throw new HttpError(422, `Ce service s’annule au moins ${duree(delai)} à l’avance.`)
  }
  await rendezVous.update({ statut: 'annule' })
  res.json(rendezVous)
})

// Seule l’entreprise du rendez-vous le confirme, et seulement avant son début. Un rendez-vous confirmé ne s’annule plus.
router.patch('/:id/confirmer', authentifier, autoriser('entreprise'), async (req, res) => {
  await terminerEchus()
  const rendezVous = await trouverRendezVous(req.params.id)
  if (!(await partieConcernee(req, rendezVous))) throw new HttpError(403, 'Ce rendez-vous appartient à une autre entreprise.')
  if (rendezVous.statut !== 'en_attente') throw new HttpError(409, 'Seul un rendez-vous en attente peut être confirmé.')
  if (rendezVous.debut.getTime() <= Date.now()) throw new HttpError(409, 'Ce rendez-vous est déjà commencé.')
  await rendezVous.update({ statut: 'confirme' })
  res.json(rendezVous)
})

export default router
