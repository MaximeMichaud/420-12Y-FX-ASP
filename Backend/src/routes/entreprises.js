import { Router } from 'express'
import { Categorie, Disponibilite, Entreprise, Service, User } from '../models/index.js'
import HttpError from '../utils/HttpError.js'
import { lireIdentifiant } from '../utils/validation.js'

const router = Router()

// Fiche publique : aucune connexion n’est requise. Une entreprise au compte inactif est introuvable.
router.get('/:id', async (req, res) => {
  const id = lireIdentifiant(req.params.id, 'Entreprise introuvable.')
  const entreprise = await Entreprise.findByPk(id, {
    attributes: ['id', 'nom', 'description', 'adresse', 'siteWeb', 'logo'],
    include: { model: User, as: 'utilisateur', attributes: ['actif'] },
  })
  if (!entreprise || !entreprise.utilisateur.actif) throw new HttpError(404, 'Entreprise introuvable.')

  const [disponibilites, services] = await Promise.all([
    Disponibilite.findAll({ where: { entrepriseId: id }, attributes: ['jourSemaine', 'heureDebut', 'heureFin'], order: [['jourSemaine', 'ASC'], ['heureDebut', 'ASC']] }),
    // Un service retiré ou d’une catégorie désactivée n’est plus offert aux clients.
    Service.findAll({
      where: { entrepriseId: id, actif: true },
      attributes: ['id', 'nom', 'description', 'prix', 'duree'],
      include: { model: Categorie, as: 'categorie', attributes: ['id', 'nom'], where: { actif: true } },
      order: [['categorie', 'nom', 'ASC'], ['nom', 'ASC']],
    }),
  ])

  const { utilisateur, ...fiche } = entreprise.toJSON()
  res.json({
    ...fiche,
    disponibilites,
    // Chaque service a sa propre note, jamais l’entreprise. Les avis n’existent pas encore : aucune note pour l’instant.
    services: services.map((service) => ({ ...service.toJSON(), noteMoyenne: null })),
  })
})

export default router
