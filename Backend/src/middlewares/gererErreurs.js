import HttpError from '../utils/HttpError.js'

export function routeIntrouvable(_req, res) {
  res.status(404).json({ message: 'Ressource introuvable.' })
}

export function gererErreurs(err, _req, res, _next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ message: err.message, ...(err.erreurs && { erreurs: err.erreurs }) })
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Le corps de la requête n’est pas un JSON valide.' })
  }
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({ message: 'Cette adresse courriel est déjà utilisée.', erreurs: { courriel: 'Cette adresse courriel est déjà utilisée.' } })
  }
  if (err.expose && err.status) {
    return res.status(err.status).json({ message: err.message })
  }
  console.error(err)
  res.status(500).json({ message: 'Erreur interne du serveur.' })
}
