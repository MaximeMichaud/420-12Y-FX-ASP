import { Router } from 'express'
import bcrypt from 'bcrypt'
import { Op } from 'sequelize'
import { User, Client, Entreprise, Categorie, Service, RendezVous, Avis } from '../models/index.js'
import { ROLES } from '../models/User.js'
import { authentifier, autoriser } from '../middlewares/auth.js'
import { chargerCompte, mettreAJourCompte, verifierPasDernierAdmin } from '../utils/comptes.js'
import HttpError from '../utils/HttpError.js'
import { champsManquants, exigerChamps, rejeterInvalides, erreurMotDePasse, erreurTexte, lireIdentifiant } from '../utils/validation.js'

const router = Router()

// Toutes les routes admin : il faut être connecté (sinon 401) et avoir le rôle admin (sinon 403).
router.use(authentifier, autoriser('admin'))

async function trouverUtilisateur(id) {
  const utilisateur = await User.findByPk(lireIdentifiant(id))
  if (!utilisateur) throw new HttpError(404, 'Utilisateur introuvable.')
  return utilisateur
}

router.get('/utilisateurs', async (req, res) => {
  const { q, role, actif } = req.query
  rejeterInvalides({
    role: role === undefined || ROLES.includes(role) ? null : 'Rôle inconnu.',
    actif: actif === undefined || ['true', 'false'].includes(actif) ? null : 'Valeur attendue : true ou false.',
  })
  const where = {}
  if (role) where.role = role
  if (actif) where.actif = actif === 'true'
  if (typeof q === 'string' && q.trim()) {
    const motif = `%${q.trim()}%`
    where[Op.or] = [
      { courriel: { [Op.like]: motif } },
      { '$client.prenom$': { [Op.like]: motif } },
      { '$client.nom$': { [Op.like]: motif } },
      { '$entreprise.nom$': { [Op.like]: motif } },
    ]
  }
  const utilisateurs = await User.findAll({
    where,
    include: [
      { model: Client, as: 'client', attributes: ['prenom', 'nom'] },
      { model: Entreprise, as: 'entreprise', attributes: ['nom'] },
    ],
    // Trié par courriel, le seul champ que tous les comptes ont.
    order: [['courriel', 'ASC']],
  })
  res.json(utilisateurs)
})

router.get('/utilisateurs/:id', async (req, res) => {
  res.json(await chargerCompte(lireIdentifiant(req.params.id)))
})

router.put('/utilisateurs/:id', async (req, res) => {
  res.json(await mettreAJourCompte(await trouverUtilisateur(req.params.id), req.body))
})

// Mot de passe oublié : l’admin en choisit un temporaire et le transmet à l’utilisateur hors de l’application.
router.put('/utilisateurs/:id/mot-de-passe', async (req, res) => {
  const utilisateur = await trouverUtilisateur(req.params.id)
  const corps = req.body ?? {}
  exigerChamps(champsManquants(corps, ['nouveauMotDePasse']))
  rejeterInvalides({ nouveauMotDePasse: erreurMotDePasse(corps.nouveauMotDePasse) })
  await utilisateur.update({ motDePasse: await bcrypt.hash(corps.nouveauMotDePasse, 10) })
  res.status(204).end()
})

// Aucun compte n’est supprimé : l’admin change seulement actif.
// desactiveParAdmin retient que c’est lui qui a désactivé le compte ; il revient à false quand il le réactive.
router.patch('/utilisateurs/:id/statut', async (req, res) => {
  const utilisateur = await trouverUtilisateur(req.params.id)
  const corps = req.body ?? {}
  exigerChamps(champsManquants(corps, ['actif']))
  rejeterInvalides({ actif: typeof corps.actif === 'boolean' ? null : 'Valeur attendue : true ou false.' })
  if (!corps.actif) await verifierPasDernierAdmin(utilisateur)
  await utilisateur.update({ actif: corps.actif, desactiveParAdmin: !corps.actif })
  res.json(utilisateur)
})

async function trouverCategorie(id) {
  const categorie = await Categorie.findByPk(lireIdentifiant(id, 'Catégorie introuvable.'))
  if (!categorie) throw new HttpError(404, 'Catégorie introuvable.')
  return categorie
}

// Le nom est obligatoire, fait 100 caractères au plus et n’appartient à aucune autre catégorie.
async function validerNomCategorie(nom, idActuel) {
  exigerChamps(champsManquants({ nom }, ['nom']))
  rejeterInvalides({ nom: erreurTexte(nom, 100) })
  const existante = await Categorie.findOne({ where: { nom: nom.trim() } })
  if (existante && existante.id !== idActuel) {
    throw new HttpError(409, 'Cette catégorie existe déjà.', { nom: 'Cette catégorie existe déjà.' })
  }
  return nom.trim()
}

// L’admin voit toutes les catégories, actives et inactives.
router.get('/categories', async (_req, res) => {
  res.json(await Categorie.findAll({ order: [['nom', 'ASC']] }))
})

router.post('/categories', async (req, res) => {
  const nom = await validerNomCategorie((req.body ?? {}).nom)
  res.status(201).json(await Categorie.create({ nom }))
})

// Renommer, désactiver ou réactiver : seuls les champs envoyés changent.
router.patch('/categories/:id', async (req, res) => {
  const categorie = await trouverCategorie(req.params.id)
  const corps = req.body ?? {}
  const modifications = {}
  if (corps.nom !== undefined) modifications.nom = await validerNomCategorie(corps.nom, categorie.id)
  if (corps.actif !== undefined) {
    rejeterInvalides({ actif: typeof corps.actif === 'boolean' ? null : 'Valeur attendue : true ou false.' })
    modifications.actif = corps.actif
  }
  await categorie.update(modifications)
  res.json(categorie)
})

router.delete('/categories/:id', async (req, res) => {
  const categorie = await trouverCategorie(req.params.id)
  // La base refuse de supprimer une catégorie qui a des services (clé étrangère RESTRICT) : on répond 409, l’admin peut la désactiver.
  if ((await Service.count({ where: { categorieId: categorie.id } })) > 0) {
    throw new HttpError(409, 'Cette catégorie a des services. Désactivez-la plutôt.')
  }
  await categorie.destroy()
  res.status(204).end()
})

// La modération change seulement actif : tout autre champ envoyé, par exemple un nouveau commentaire, donne 422.
function lireActif(corps) {
  const { actif, ...autres } = corps ?? {}
  const erreurs = { actif: typeof actif === 'boolean' ? null : 'Valeur attendue : true ou false.' }
  for (const champ in autres) erreurs[champ] = 'Ce champ ne peut pas être modifié.'
  rejeterInvalides(erreurs)
  return actif
}

// L’admin voit tous les services, actifs ou non, avec leur entreprise et leur catégorie.
router.get('/services', async (_req, res) => {
  const services = await Service.findAll({
    attributes: ['id', 'nom', 'prix', 'actif'],
    include: [
      { model: Entreprise, as: 'entreprise', attributes: ['id', 'nom'] },
      { model: Categorie, as: 'categorie', attributes: ['id', 'nom'] },
    ],
    order: [['entreprise', 'nom', 'ASC'], ['nom', 'ASC']],
  })
  res.json(services)
})

// Un service désactivé n’est plus listé ni réservable ; ses rendez-vous existants restent. Rien n’est supprimé : l’admin peut le réactiver.
router.patch('/services/:id', async (req, res) => {
  const service = await Service.findByPk(lireIdentifiant(req.params.id, 'Service introuvable.'))
  if (!service) throw new HttpError(404, 'Service introuvable.')
  await service.update({ actif: lireActif(req.body) })
  res.json(service)
})

// Tous les avis, masqués ou non, les plus récents d’abord, avec leur auteur, leur service et son entreprise.
router.get('/avis', async (_req, res) => {
  const avis = await Avis.findAll({
    include: {
      model: RendezVous,
      as: 'rendezVous',
      attributes: ['id'],
      include: [
        { model: Client, as: 'client', attributes: ['prenom', 'nom'] },
        { model: Service, as: 'service', attributes: ['nom'], include: { model: Entreprise, as: 'entreprise', attributes: ['nom'] } },
      ],
    },
    order: [['id', 'DESC']],
  })
  res.json(avis)
})

// L’admin masque ou réaffiche un avis. Il ne le réécrit jamais : la note et le texte d’origine restent dans la base.
router.patch('/avis/:id', async (req, res) => {
  const avis = await Avis.findByPk(lireIdentifiant(req.params.id, 'Avis introuvable.'))
  if (!avis) throw new HttpError(404, 'Avis introuvable.')
  await avis.update({ actif: lireActif(req.body) })
  res.json(avis)
})

export default router
