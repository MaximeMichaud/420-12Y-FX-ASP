import { Router } from 'express'
import bcrypt from 'bcrypt'
import { User } from '../models/index.js'
import { authentifier } from '../middlewares/auth.js'
import { chargerCompte, mettreAJourCompte, verifierPasDernierAdmin } from '../utils/comptes.js'
import HttpError from '../utils/HttpError.js'
import { champsManquants, exigerChamps, rejeterInvalides, erreurMotDePasse } from '../utils/validation.js'

const router = Router()

// The account always comes from the token, never from an id in the URL.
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
  // 403 rather than 401: the session is valid, and a 401 would log the user out in the interface.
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

// Deactivation only: the account and its data are kept, and only an admin can reactivate it.
router.post('/desactivation', async (req, res) => {
  await verifierPasDernierAdmin(req.utilisateur)
  await req.utilisateur.update({ actif: false })
  res.json({ actif: false })
})

export default router
