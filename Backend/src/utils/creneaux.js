import { Op } from 'sequelize'
import { Categorie, Disponibilite, Entreprise, Indisponibilite, RendezVous, Service, User } from '../models/index.js'
import HttpError from './HttpError.js'

export const MINUTE = 60 * 1000
const QUART_HEURE = 15 * MINUTE

// Un service s’offre seulement s’il est actif, dans une catégorie active, chez une entreprise au compte actif.
export async function serviceOffert(id) {
  const service = await Service.findOne({
    where: { id, actif: true },
    include: [
      { model: Categorie, as: 'categorie', attributes: [], where: { actif: true } },
      {
        model: Entreprise,
        as: 'entreprise',
        attributes: ['delaiReservation'], // Le délai de réservation est celui de l’entreprise, le même pour tous ses services.
        required: true, // Sans lui, Sequelize ferait une jointure facultative et trouverait le service d’une entreprise au compte inactif.
        include: { model: User, as: 'utilisateur', attributes: [], where: { actif: true } },
      },
    ],
  })
  if (!service) throw new HttpError(404, 'Service introuvable.')
  return service
}

// « 09:30:00 » le jour donné, à l’heure du Québec (fuseau fixé dans server.js), en millisecondes.
export function aHeure(jour, heure) {
  const [heures, minutes] = heure.split(':')
  return new Date(jour.getFullYear(), jour.getMonth(), jour.getDate(), heures, minutes).getTime()
}
// Ce qui occupe l’entreprise : ses blocages et ses rendez-vous non annulés, tous services confondus.
// Deux périodes se chevauchent si chacune commence avant la fin de l’autre : 9 h à 10 h et 10 h à 11 h ne se chevauchent pas.
export async function periodesOccupees(entrepriseId, debut, fin, transaction) {
  const pendant = { debut: { [Op.lt]: fin }, fin: { [Op.gt]: debut } }
  const [blocages, rendezVous] = await Promise.all([
    Indisponibilite.findAll({ where: { entrepriseId, ...pendant }, transaction }),
    RendezVous.findAll({
      where: { statut: { [Op.ne]: 'annule' }, ...pendant },
      include: { model: Service, as: 'service', attributes: [], where: { entrepriseId } },
      transaction,
    }),
  ])
  return [...blocages, ...rendezVous]
}
// Même règle, mais en mémoire : on teste chaque créneau sans refaire de requête.
const chevauche = (periodes, debut, fin) => periodes.some((p) => debut < p.fin.getTime() && fin > p.debut.getTime())

// Les créneaux ne sont jamais enregistrés : ils sont recalculés à chaque requête à partir de l’horaire.
// du et au sont des jours entiers (minuit) ; au est compris.
export async function creneauxLibres(service, du, au) {
  const finFenetre = new Date(au.getFullYear(), au.getMonth(), au.getDate() + 1)
  const [plages, occupees] = await Promise.all([
    Disponibilite.findAll({ where: { entrepriseId: service.entrepriseId }, order: [['heureDebut', 'ASC']] }),
    periodesOccupees(service.entrepriseId, du, finFenetre),
  ])

  // Le délai de réservation masque les créneaux trop proches : 240 minutes, c’est au moins 4 h à l’avance.
  const limite = Date.now() + service.entreprise.delaiReservation * MINUTE
  const duree = service.duree * MINUTE
  const creneaux = []
  for (const jour = new Date(du); jour < finFenetre; jour.setDate(jour.getDate() + 1)) { // setDate et non + 24 h : le jour où l’heure recule dure 25 h.
    for (const plage of plages.filter((p) => p.jourSemaine === jour.getDay())) {
      const fermeture = aHeure(jour, plage.heureFin)
      // Un début à chaque quart d’heure, tant que le service finit au plus tard à la fermeture.
      for (let debut = aHeure(jour, plage.heureDebut); debut + duree <= fermeture; debut += QUART_HEURE) {
        if (debut >= limite && !chevauche(occupees, debut, debut + duree)) {
          creneaux.push({ debut: new Date(debut), fin: new Date(debut + duree) })
        }
      }
    }
  }
  return creneaux
}
