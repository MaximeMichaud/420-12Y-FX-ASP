import { Router } from 'express'
import { authentifier, autoriser } from '../middlewares/auth.js'
import { Favoris } from '../models/index.js'
import { Entreprise } from '../models/index.js'
import { clientConnecte } from '../utils/comptes.js'
import { COMPTE_ACTIF, favorisDuClient } from '../utils/favoris.js'
import HttpError from '../utils/HttpError.js'
import { lireIdentifiant } from '../utils/validation.js'

const router = Router()
const attributs = ['id', 'nom', 'adresse', 'logo']

router.use(authentifier, autoriser('client'))

router.get('/', async (req, res) => {
  const client = await clientConnecte(req)
  const entreprises = await Entreprise.findAll({
    attributes: attributs,
    include: [COMPTE_ACTIF, favorisDuClient(client.id)],
    order: [['nom', 'ASC']],
  })
  res.json(entreprises)
})

router.put('/:id', async (req, res) => {
  const entrepriseId = lireIdentifiant(req.params.id, 'Entreprise introuvable.')
  const entreprise = await Entreprise.findByPk(entrepriseId, { attributes: attributs, include: COMPTE_ACTIF })
  if (!entreprise) throw new HttpError(404, 'Entreprise introuvable.')

  const client = await clientConnecte(req)
  await Favoris.upsert({ clientId: client.id, entrepriseId })
  res.json(entreprise)
})

router.delete('/:id', async (req, res) => {
  const entrepriseId = lireIdentifiant(req.params.id, 'Entreprise introuvable.')
  const client = await clientConnecte(req)
  await Favoris.destroy({ where: { clientId: client.id, entrepriseId } })
  res.sendStatus(204)
})

/*
// Route publique : seulement les favoris, pour le filtre de recherche pour les clients.
router.get('/', async (_req, res) => {
  res.json(await Favoris.findAll({ where: { actif: true }, attributes: ['id', 'nom'], order: [['nom', 'ASC']] }))
})

function validerFavoris(corps) {
  rejeterInvalides({
    note: estVide(note) ? 'Ce champ est obligatoire.' ? null : 'Favoris deja présent'
  })
  return { favoris }
}
*/

export default router
