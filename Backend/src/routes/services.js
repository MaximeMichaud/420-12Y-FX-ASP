import { Router } from 'express'
import { Categorie, Entreprise, Service } from '../models/index.js'
import { authentifier, autoriser } from '../middlewares/auth.js'
import { estVide, erreurTexte, rejeterInvalides } from '../utils/validation.js'

const router = Router()

const OBLIGATOIRE = 'Ce champ est obligatoire.'

// L’entreprise vient toujours du jeton, jamais du corps de la requête.
const entrepriseConnectee = (req) => Entreprise.findOne({ where: { userId: req.utilisateur.id } })

function erreurPrix(prix) {
  if (estVide(prix)) return OBLIGATOIRE
  if (typeof prix !== 'number' || !Number.isFinite(prix)) return 'Le prix doit être un nombre.'
  return prix >= 0 && prix < 1000000 ? null : 'Le prix doit être entre 0 et 999 999,99 $.'
}

// Absent, le champ garde sa valeur par défaut ; présent, ce doit être un nombre entier de minutes.
function erreurMinutes(valeur, minimum, maximum) {
  if (valeur === undefined) return null
  return Number.isInteger(valeur) && valeur >= minimum && valeur <= maximum ? null : `Nombre entier de minutes entre ${minimum} et ${maximum}.`
}

// Un champ absent donne aussi 422 : une seule réponse liste toutes les erreurs du formulaire.
async function validerService(corps) {
  const { nom, description, prix, categorieId, duree, delaiReservation, delaiAnnulation } = corps
  // Toute catégorie active est permise, quel que soit le secteur de l’entreprise.
  const categorie = Number.isInteger(categorieId) ? await Categorie.findByPk(categorieId) : null
  rejeterInvalides({
    nom: estVide(nom) ? OBLIGATOIRE : erreurTexte(nom, 150),
    description: estVide(description) ? null : erreurTexte(description, 1000),
    prix: erreurPrix(prix),
    categorieId: estVide(categorieId) ? OBLIGATOIRE : categorie?.actif ? null : 'Catégorie introuvable ou inactive.',
    // Une durée d’au plus une journée ; des délais d’au plus 30 jours, la plus longue période de créneaux affichée.
    duree: erreurMinutes(duree, 1, 1440),
    delaiReservation: erreurMinutes(delaiReservation, 0, 43200),
    delaiAnnulation: erreurMinutes(delaiAnnulation, 0, 43200),
  })
  return {
    nom: nom.trim(),
    description: estVide(description) ? null : description.trim(),
    prix,
    categorieId,
    duree,
    delaiReservation,
    delaiAnnulation,
  }
}

// Sans durée ni délais, le service prend 45 min, 4 h et 2 h (valeurs par défaut du modèle Service).
router.post('/', authentifier, autoriser('entreprise'), async (req, res) => {
  const donnees = await validerService(req.body ?? {})
  const entreprise = await entrepriseConnectee(req)
  res.status(201).json(await Service.create({ ...donnees, entrepriseId: entreprise.id }))
})

// Triés par catégorie, pour les afficher regroupés dans l’espace entreprise.
router.get('/miens', authentifier, autoriser('entreprise'), async (req, res) => {
  const entreprise = await entrepriseConnectee(req)
  const services = await Service.findAll({
    where: { entrepriseId: entreprise.id },
    include: { model: Categorie, as: 'categorie', attributes: ['id', 'nom'] },
    order: [['categorie', 'nom', 'ASC'], ['nom', 'ASC']],
  })
  res.json(services)
})

export default router
