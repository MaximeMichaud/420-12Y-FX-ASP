import { Router } from 'express'
import { Indisponibilite } from '../models/index.js'
import { authentifier, autoriser } from '../middlewares/auth.js'
import { entrepriseConnectee } from '../utils/comptes.js'
import HttpError from '../utils/HttpError.js'
import { estVide, erreurTexte, lireIdentifiant, rejeterInvalides } from '../utils/validation.js'

const router = Router()

const OBLIGATOIRE = 'Ce champ est obligatoire.'

// Une date ISO, par exemple 2026-12-21T00:00:00.000Z, comme l’envoie l’interface.
function erreurDate(valeur) {
  if (estVide(valeur)) return OBLIGATOIRE
  return typeof valeur === 'string' && !Number.isNaN(Date.parse(valeur)) ? null : 'Date invalide.'
}

// Chaque entreprise ne voit et ne modifie que ses propres blocages.
router.use(authentifier, autoriser('entreprise'))

router.get('/', async (req, res) => {
  const entreprise = await entrepriseConnectee(req)
  res.json(await Indisponibilite.findAll({ where: { entrepriseId: entreprise.id }, order: [['debut', 'ASC']] }))
})

// Un blocage n’annule pas les rendez-vous déjà pris : il retire seulement les créneaux libres de sa période.
router.post('/', async (req, res) => {
  const { debut, fin, motif } = req.body ?? {}
  rejeterInvalides({
    debut: erreurDate(debut),
    fin: erreurDate(fin),
    motif: estVide(motif) ? null : erreurTexte(motif, 150),
  })
  rejeterInvalides({ fin: new Date(fin) > new Date(debut) ? null : 'La fin doit être après le début.' })

  const entreprise = await entrepriseConnectee(req)
  const blocage = await Indisponibilite.create({
    entrepriseId: entreprise.id,
    debut: new Date(debut),
    fin: new Date(fin),
    motif: estVide(motif) ? null : motif.trim(),
  })
  res.status(201).json(blocage)
})

router.delete('/:id', async (req, res) => {
  const blocage = await Indisponibilite.findByPk(lireIdentifiant(req.params.id, 'Blocage introuvable.'))
  if (!blocage) throw new HttpError(404, 'Blocage introuvable.')
  const entreprise = await entrepriseConnectee(req)
  if (blocage.entrepriseId !== entreprise.id) throw new HttpError(403, 'Ce blocage appartient à une autre entreprise.')
  await blocage.destroy()
  res.status(204).end()
})

export default router
