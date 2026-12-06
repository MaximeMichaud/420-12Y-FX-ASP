import { Router } from 'express'
import { Categorie, Service } from '../models/index.js'
import { authentifier, autoriser } from '../middlewares/auth.js'
import { entrepriseConnectee } from '../utils/comptes.js'
import { creneauxLibres, serviceOffert } from '../utils/creneaux.js'
import HttpError from '../utils/HttpError.js'
import { estVide, erreurTexte, lireIdentifiant, rejeterInvalides } from '../utils/validation.js'

const router = Router()

const OBLIGATOIRE = 'Ce champ est obligatoire.'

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
// En modification, un champ absent garde sa valeur : seuls les champs envoyés sont validés.
async function validerService(corps, modification = false) {
  const { nom, description, prix, categorieId, duree, delaiReservation, delaiAnnulation } = corps
  // Toute catégorie active est permise, quel que soit le secteur de l’entreprise.
  const categorie = Number.isInteger(categorieId) ? await Categorie.findByPk(categorieId) : null
  const erreurs = {
    nom: estVide(nom) ? OBLIGATOIRE : erreurTexte(nom, 150),
    description: estVide(description) ? null : erreurTexte(description, 1000),
    prix: erreurPrix(prix),
    categorieId: estVide(categorieId) ? OBLIGATOIRE : categorie?.actif ? null : 'Catégorie introuvable ou inactive.',
    // Une durée d’au plus une journée ; des délais d’au plus 30 jours, la plus longue période de créneaux affichée.
    duree: erreurMinutes(duree, 1, 1440),
    delaiReservation: erreurMinutes(delaiReservation, 0, 43200),
    delaiAnnulation: erreurMinutes(delaiAnnulation, 0, 43200),
  }
  if (modification) for (const champ in erreurs) if (corps[champ] === undefined) erreurs[champ] = null
  rejeterInvalides(erreurs)
  const donnees = {
    nom: nom?.trim(),
    description: estVide(description) ? null : description.trim(),
    prix,
    categorieId,
    duree,
    delaiReservation,
    delaiAnnulation,
  }
  for (const champ in donnees) if (corps[champ] === undefined) delete donnees[champ]
  return donnees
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

// « 2026-12-08 » devient le 8 décembre à minuit, heure du Québec ; null si la date n’existe pas (2026-02-30).
function lireJour(valeur) {
  if (typeof valeur !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valeur)) return null
  const [annee, mois, jour] = valeur.split('-').map(Number)
  const date = new Date(annee, mois - 1, jour)
  return date.getFullYear() === annee && date.getMonth() === mois - 1 && date.getDate() === jour ? date : null
}

// Public : les créneaux libres d’un service, du jour du au jour au compris, 30 jours au plus.
router.get('/:id/creneaux', async (req, res) => {
  const service = await serviceOffert(lireIdentifiant(req.params.id, 'Service introuvable.'))
  const { du, au } = req.query
  const [jourDu, jourAu] = [lireJour(du), lireJour(au)]
  const erreurJour = (valeur, date) => (estVide(valeur) ? OBLIGATOIRE : date ? null : 'Date attendue au format AAAA-MM-JJ.')
  const erreurs = { du: erreurJour(du, jourDu), au: erreurJour(au, jourAu) }
  if (jourDu && jourAu) {
    // Math.round : un jour de changement d’heure dure 23 ou 25 heures.
    const jours = Math.round((jourAu - jourDu) / (24 * 60 * 60 * 1000)) + 1
    if (jours < 1) erreurs.au = 'La date de fin doit suivre la date de début.'
    else if (jours > 30) erreurs.au = '30 jours au plus.'
  }
  rejeterInvalides(erreurs)
  res.json(await creneauxLibres(service, jourDu, jourAu))
})

// Une entreprise ne modifie que ses propres services : 403 pour celui d’une autre entreprise.
router.patch('/:id', authentifier, autoriser('entreprise'), async (req, res) => {
  const service = await Service.findByPk(lireIdentifiant(req.params.id, 'Service introuvable.'))
  if (!service) throw new HttpError(404, 'Service introuvable.')
  const entreprise = await entrepriseConnectee(req)
  if (service.entrepriseId !== entreprise.id) throw new HttpError(403, 'Ce service appartient à une autre entreprise.')
  const { actif } = req.body ?? {}
  rejeterInvalides({ actif: actif === undefined || typeof actif === 'boolean' ? null : 'Valeur attendue : true ou false.' })
  // Retirer un service le désactive sans le supprimer : ses rendez-vous restent. Seul l’admin peut le réactiver.
  if (actif === true && !service.actif) throw new HttpError(403, 'Seul l’administrateur peut réactiver un service.')
  const donnees = await validerService(req.body ?? {}, true)
  await service.update(actif === undefined ? donnees : { ...donnees, actif })
  res.json(service)
})

export default router
