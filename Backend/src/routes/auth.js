import { Router } from 'express'
import bcrypt from 'bcrypt'
import { sequelize, User, Client, Entreprise } from '../models/index.js'
import { validerCompte, verifierCourrielLibre } from '../utils/comptes.js'
import HttpError from '../utils/HttpError.js'
import { geocoder } from '../utils/geocodage.js'
import { signerJeton } from '../utils/jeton.js'
import { champsManquants, exigerChamps, rejeterInvalides, erreurCourriel, normaliserCourriel } from '../utils/validation.js'
import { authentifier } from '../middlewares/auth.js'

const router = Router()

router.post('/inscription', async (req, res) => {
  const { utilisateur, client, motDePasse } = validerCompte(req.body, { role: 'client', avecMotDePasse: true })
  await verifierCourrielLibre(utilisateur.courriel)
  // Localisée avant la transaction : une adresse introuvable ne crée aucun compte.
  const coordonnees = await geocoder(client.adresse, 'client.adresse')
  const hash = await bcrypt.hash(motDePasse, 10)
  // Le User et sa fiche Client sont créés ensemble ou pas du tout.
  const cree = await sequelize.transaction(async (transaction) => {
    // Le rôle est toujours fixé par le serveur : impossible de s’inscrire comme admin.
    const user = await User.create({ ...utilisateur, role: 'client', motDePasse: hash }, { transaction })
    const fiche = await Client.create({ ...client, ...coordonnees, userId: user.id }, { transaction })
    return { user, fiche }
  })
  res.status(201).json({ id: cree.user.id, courriel: cree.user.courriel, role: cree.user.role, client: cree.fiche })
})

router.post('/inscription-entreprise', async (req, res) => {
  const { utilisateur, entreprise, motDePasse } = validerCompte(req.body, { role: 'entreprise', avecMotDePasse: true })
  await verifierCourrielLibre(utilisateur.courriel)
  // Localisée avant la transaction : une adresse introuvable ne crée aucun compte.
  const coordonnees = await geocoder(entreprise.adresse, 'entreprise.adresse')
  const hash = await bcrypt.hash(motDePasse, 10)
  // Le User et son Entreprise sont créés ensemble ou pas du tout.
  const cree = await sequelize.transaction(async (transaction) => {
    const user = await User.create({ ...utilisateur, role: 'entreprise', motDePasse: hash }, { transaction })
    const fiche = await Entreprise.create({ ...entreprise, ...coordonnees, userId: user.id }, { transaction })
    return { user, fiche }
  })
  res.status(201).json({ id: cree.user.id, courriel: cree.user.courriel, role: cree.user.role, entreprise: cree.fiche })
})

router.post('/connexion', async (req, res) => {
  const corps = req.body ?? {}
  exigerChamps(champsManquants(corps, ['courriel', 'motDePasse']))
  rejeterInvalides({
    courriel: erreurCourriel(corps.courriel),
    motDePasse: typeof corps.motDePasse === 'string' ? null : 'Format invalide.',
  })

  const utilisateur = await User.scope('avecMotDePasse').findOne({ where: { courriel: normaliserCourriel(corps.courriel) } })
  if (!utilisateur || !(await bcrypt.compare(corps.motDePasse, utilisateur.motDePasse))) {
    throw new HttpError(401, 'Courriel ou mot de passe invalide.')
  }
  // Vérifié après le mot de passe : un inconnu n’apprend pas qu’un compte est désactivé.
  if (!utilisateur.actif) throw new HttpError(403, 'Ce compte est désactivé. Contactez l’administrateur.')

  res.json({ token: signerJeton(utilisateur), utilisateur })
})

router.get('/moi', authentifier, (req, res) => {
  res.json({ utilisateur: req.utilisateur })
})

export default router
