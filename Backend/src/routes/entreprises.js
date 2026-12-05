import { Router } from 'express'
import { Categorie, Disponibilite, Entreprise, Service, User } from '../models/index.js'
import HttpError from '../utils/HttpError.js'
import { estVide, lireIdentifiant, rejeterInvalides } from '../utils/validation.js'

const router = Router()

// Recherche sans majuscules, sans accents et avec l’apostrophe droite : « changement d'huile » trouve « Changement d’huile ».
const normaliser = (texte) => texte.normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/’/g, "'").toLowerCase()

// Liste publique : nom de l’entreprise ou du service (q), catégorie (categorieId) et tri par prix (tri).
router.get('/', async (req, res) => {
  const { q, categorieId, tri } = req.query
  rejeterInvalides({
    q: q === undefined || typeof q === 'string' ? null : 'Format invalide.',
    categorieId: estVide(categorieId) || /^\d{1,10}$/.test(categorieId) ? null : 'Catégorie invalide.',
    tri: estVide(tri) || ['prix_asc', 'prix_desc'].includes(tri) ? null : 'Tri attendu : prix_asc ou prix_desc.',
  })

  // Comme la fiche : comptes actifs, services actifs et catégories actives seulement.
  const entreprises = await Entreprise.findAll({
    attributes: ['id', 'nom', 'adresse', 'logo'],
    include: [
      { model: User, as: 'utilisateur', attributes: [], where: { actif: true } },
      {
        model: Service,
        as: 'services',
        required: false,
        where: { actif: true },
        attributes: ['id', 'nom', 'prix'],
        include: { model: Categorie, as: 'categorie', attributes: ['id', 'nom'], where: { actif: true } },
      },
    ],
    order: [['nom', 'ASC'], ['services', 'nom', 'ASC']],
  })

  const recherche = normaliser(q?.trim() ?? '')
  const resultats = []
  for (const entreprise of entreprises) {
    const nomTrouve = normaliser(entreprise.nom).includes(recherche)
    // Si le nom de l’entreprise correspond, tous ses services comptent ; sinon, seulement ceux dont le nom correspond.
    const services = entreprise.services.filter(
      (service) =>
        (estVide(categorieId) || service.categorie.id === Number(categorieId)) &&
        (nomTrouve || normaliser(service.nom).includes(recherche)),
    )
    // Sans filtre de catégorie, une entreprise trouvée par son nom reste dans la liste, même sans service.
    if (services.length === 0 && (!estVide(categorieId) || !nomTrouve)) continue
    const { id, nom, adresse, logo } = entreprise
    resultats.push({ id, nom, adresse, logo, services, prixMin: services.length ? Math.min(...services.map((s) => Number(s.prix))) : null })
  }

  // Le tri par prix utilise le service correspondant le moins cher ; une entreprise sans prix passe à la fin.
  if (!estVide(tri)) {
    const sens = tri === 'prix_asc' ? 1 : -1
    resultats.sort((a, b) => (a.prixMin === null) - (b.prixMin === null) || sens * (a.prixMin - b.prixMin))
  }
  res.json(resultats)
})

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
