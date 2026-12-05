import { Router } from 'express'
import { Op } from 'sequelize'
import { Disponibilite } from '../models/index.js'
import { authentifier, autoriser } from '../middlewares/auth.js'
import { entrepriseConnectee } from '../utils/comptes.js'
import HttpError from '../utils/HttpError.js'
import { estVide, lireIdentifiant, rejeterInvalides } from '../utils/validation.js'

const router = Router()

const OBLIGATOIRE = 'Ce champ est obligatoire.'
// De 00:00 à 23:45, toujours à la minute 00, 15, 30 ou 45.
const HEURE = /^([01]\d|2[0-3]):(00|15|30|45)$/

function erreurHeure(valeur) {
  if (estVide(valeur)) return OBLIGATOIRE
  return typeof valeur === 'string' && HEURE.test(valeur) ? null : 'Heure au format HH:MM, à la minute 00, 15, 30 ou 45.'
}

function erreurJour(valeur) {
  if (estVide(valeur)) return OBLIGATOIRE
  return Number.isInteger(valeur) && valeur >= 0 && valeur <= 6 ? null : 'Jour invalide : de 0 (dimanche) à 6 (samedi).'
}

// Chaque entreprise ne voit et ne modifie que ses propres plages.
router.use(authentifier, autoriser('entreprise'))

router.get('/', async (req, res) => {
  const entreprise = await entrepriseConnectee(req)
  res.json(await Disponibilite.findAll({ where: { entrepriseId: entreprise.id }, order: [['jourSemaine', 'ASC'], ['heureDebut', 'ASC']] }))
})

router.post('/', async (req, res) => {
  const { jourSemaine, heureDebut, heureFin } = req.body ?? {}
  rejeterInvalides({ jourSemaine: erreurJour(jourSemaine), heureDebut: erreurHeure(heureDebut), heureFin: erreurHeure(heureFin) })
  // Au format HH:MM, les heures se comparent comme du texte : « 09:00 » vient avant « 12:00 ».
  rejeterInvalides({ heureFin: heureFin > heureDebut ? null : 'La fin doit être après le début.' })

  const entreprise = await entrepriseConnectee(req)
  // Deux plages se chevauchent si chacune commence avant la fin de l’autre : 9 h-12 h et 12 h-15 h se suivent sans se chevaucher.
  const chevauchement = await Disponibilite.findOne({
    where: { entrepriseId: entreprise.id, jourSemaine, heureDebut: { [Op.lt]: heureFin }, heureFin: { [Op.gt]: heureDebut } },
  })
  rejeterInvalides({ heureDebut: chevauchement ? 'Cette plage chevauche une autre plage du même jour.' : null })

  const plage = await Disponibilite.create({ entrepriseId: entreprise.id, jourSemaine, heureDebut, heureFin })
  // reload : les heures reviennent au format de la base (09:00:00), comme dans GET.
  res.status(201).json(await plage.reload())
})

router.delete('/:id', async (req, res) => {
  const plage = await Disponibilite.findByPk(lireIdentifiant(req.params.id, 'Plage introuvable.'))
  if (!plage) throw new HttpError(404, 'Plage introuvable.')
  const entreprise = await entrepriseConnectee(req)
  if (plage.entrepriseId !== entreprise.id) throw new HttpError(403, 'Cette plage appartient à une autre entreprise.')
  await plage.destroy()
  res.status(204).end()
})

export default router
