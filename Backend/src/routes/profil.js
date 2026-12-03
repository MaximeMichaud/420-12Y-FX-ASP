import { Router } from 'express'
import bcrypt from 'bcrypt'
import { User, Entreprise } from '../models/index.js'
import { authentifier, autoriser } from '../middlewares/auth.js'
import { chargerCompte, mettreAJourCompte, verifierPasDernierAdmin } from '../utils/comptes.js'
import HttpError from '../utils/HttpError.js'
import { televerserLogo, supprimerLogo } from '../utils/logos.js'
import { champsManquants, exigerChamps, rejeterInvalides, erreurMotDePasse } from '../utils/validation.js'

const router = Router()

// Le compte vient toujours du jeton, jamais d’un id dans l’URL.
router.use(authentifier)

router.get('/', async (req, res) => {
  res.json(await chargerCompte(req.utilisateur.id))
})

router.put('/', async (req, res) => {
  res.json(await mettreAJourCompte(req.utilisateur, req.body))
})

router.put('/mot-de-passe', async (req, res) => {
  const corps = req.body ?? {}
  exigerChamps(champsManquants(corps, ['motDePasseActuel', 'nouveauMotDePasse']))
  rejeterInvalides({ motDePasseActuel: typeof corps.motDePasseActuel === 'string' ? null : 'Format invalide.' })

  const utilisateur = await User.scope('avecMotDePasse').findByPk(req.utilisateur.id)
  // 403 et non 401 : la session est valide, et un 401 déconnecterait l’utilisateur dans l’interface.
  if (!(await bcrypt.compare(corps.motDePasseActuel, utilisateur.motDePasse))) {
    throw new HttpError(403, 'Le mot de passe actuel est incorrect.', { motDePasseActuel: 'Le mot de passe actuel est incorrect.' })
  }
  let erreur = erreurMotDePasse(corps.nouveauMotDePasse)
  if (!erreur && corps.nouveauMotDePasse === corps.motDePasseActuel) {
    erreur = 'Le nouveau mot de passe doit être différent de l’actuel.'
  }
  rejeterInvalides({ nouveauMotDePasse: erreur })

  await utilisateur.update({ motDePasse: await bcrypt.hash(corps.nouveauMotDePasse, 10) })
  res.status(204).end()
})

// autoriser passe avant multer : un compte qui n’est pas une entreprise n’écrit aucun fichier sur le disque.
router.put('/logo', autoriser('entreprise'), televerserLogo, async (req, res) => {
  if (!req.file) throw new HttpError(400, 'Aucune image reçue.', { logo: 'Choisissez une image.' })
  const entreprise = await Entreprise.findOne({ where: { userId: req.utilisateur.id } })
  const ancien = entreprise.logo
  await entreprise.update({ logo: req.file.filename })
  await supprimerLogo(ancien)
  res.json({ logo: entreprise.logo })
})

router.delete('/logo', autoriser('entreprise'), async (req, res) => {
  const entreprise = await Entreprise.findOne({ where: { userId: req.utilisateur.id } })
  const ancien = entreprise.logo
  await entreprise.update({ logo: null })
  await supprimerLogo(ancien)
  res.status(204).end()
})

// Désactivation seulement : le compte et ses données restent, et seul un admin peut le réactiver.
router.post('/desactivation', async (req, res) => {
  await verifierPasDernierAdmin(req.utilisateur)
  await req.utilisateur.update({ actif: false })
  res.json({ actif: false })
})

export default router
