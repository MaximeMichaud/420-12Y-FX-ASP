import HttpError from '../utils/HttpError.js'

export function routeIntrouvable(_req, res) {
  res.status(404).json({ message: 'Ressource introuvable.' })
}

// Avec Express 5, une erreur lancée dans une route async arrive directement ici.
export function gererErreurs(err, _req, res, _next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ message: err.message, erreurs: err.erreurs })
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Le corps de la requête n’est pas un JSON valide.' })
  }
  console.error(err)
  res.status(500).json({ message: 'Erreur interne du serveur.' })
}
