import { User } from '../models/index.js'
import HttpError from '../utils/HttpError.js'
import { verifierJeton } from '../utils/jeton.js'

const SESSION_INVALIDE = 'Session invalide ou expirée. Veuillez vous reconnecter.'

// Relit le compte à chaque requête : un compte désactivé perd l’accès tout de suite.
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

// À utiliser après authentifier : refuse (403) un compte dont le rôle n’est pas dans la liste.
export const autoriser = (...roles) => (req, _res, next) => {
  if (!roles.includes(req.utilisateur.role)) throw new HttpError(403, 'Accès refusé pour ce rôle.')
  next()
}
