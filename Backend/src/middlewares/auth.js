import { User } from '../models/index.js'
import HttpError from '../utils/HttpError.js'
import { verifierJeton } from '../utils/jeton.js'

const SESSION_INVALIDE = 'Session invalide ou expirée. Veuillez vous reconnecter.'

// Reloads the account on every request so a deactivated account loses access immediately.
export async function authentifier(req, _res, next) {
  const [type, jeton] = (req.get('Authorization') || '').split(' ')
  if (type !== 'Bearer' || !jeton) throw new HttpError(401, 'Authentification requise.')
  let charge
  try {
    charge = verifierJeton(jeton)
  } catch {
    throw new HttpError(401, SESSION_INVALIDE)
  }
  const utilisateur = await User.findByPk(charge.sub)
  if (!utilisateur || !utilisateur.actif) throw new HttpError(401, SESSION_INVALIDE)
  req.utilisateur = utilisateur
  next()
}

export const autoriser = (...roles) => (req, _res, next) => {
  if (!roles.includes(req.utilisateur.role)) throw new HttpError(403, 'Accès refusé pour ce rôle.')
  next()
}
