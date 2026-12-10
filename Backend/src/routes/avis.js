import { Router } from 'express'
import { Avis, RendezVous } from '../models/index.js'
import { authentifier, autoriser } from '../middlewares/auth.js'
import { clientConnecte } from '../utils/comptes.js'
import HttpError from '../utils/HttpError.js'
import { terminerEchus } from '../utils/statuts.js'
import { estVide, erreurTexte, lireIdentifiant, rejeterInvalides } from '../utils/validation.js'

// Toutes les routes des avis sont ici ; le routeur est monté sur /api, d’où les chemins complets.
const router = Router()

// Mêmes règles à la création et à la modification : note entière de 1 à 5, commentaire facultatif de 1000 caractères au plus.
function validerAvis(corps) {
  const { note, commentaire } = corps ?? {}
  rejeterInvalides({
    note: estVide(note) ? 'Ce champ est obligatoire.' : Number.isInteger(note) && note >= 1 && note <= 5 ? null : 'La note est un nombre entier de 1 à 5.',
    commentaire: estVide(commentaire) ? null : erreurTexte(commentaire, 1000),
  })
  return { note, commentaire: estVide(commentaire) ? null : commentaire.trim() }
}

// Le client évalue le service d’un de ses rendez-vous terminés, une seule fois par rendez-vous.
router.post('/rendez-vous/:id/avis', authentifier, autoriser('client'), async (req, res) => {
  await terminerEchus()
  const rendezVous = await RendezVous.findByPk(lireIdentifiant(req.params.id, 'Rendez-vous introuvable.'), {
    include: { model: Avis, as: 'avis' },
  })
  if (!rendezVous) throw new HttpError(404, 'Rendez-vous introuvable.')
  const client = await clientConnecte(req)
  if (rendezVous.clientId !== client.id) throw new HttpError(403, 'Ce rendez-vous ne vous concerne pas.')
  if (rendezVous.statut !== 'termine') throw new HttpError(409, 'Seul un rendez-vous terminé peut être évalué.')
  if (rendezVous.avis) throw new HttpError(409, 'Ce rendez-vous a déjà un avis.')
  const donnees = validerAvis(req.body)
  res.status(201).json(await Avis.create({ ...donnees, rendezVousId: rendezVous.id }))
})

// Seul l’auteur modifie son avis. actif ne change pas : un avis masqué par l’administrateur reste masqué.
router.patch('/avis/:id', authentifier, autoriser('client'), async (req, res) => {
  const avis = await Avis.findByPk(lireIdentifiant(req.params.id, 'Avis introuvable.'), {
    include: { model: RendezVous, as: 'rendezVous', attributes: ['clientId'] },
  })
  if (!avis) throw new HttpError(404, 'Avis introuvable.')
  const client = await clientConnecte(req)
  if (avis.rendezVous.clientId !== client.id) throw new HttpError(403, 'Cet avis appartient à un autre client.')
  await avis.update(validerAvis(req.body))
  res.json(avis)
})

export default router
