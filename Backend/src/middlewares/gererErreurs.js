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
  // multer refuse un fichier de plus de 2 Mo.
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ message: 'L’image dépasse 2 Mo.', erreurs: { logo: '2 Mo au maximum.' } })
  }
  console.error(err)
  res.status(500).json({ message: 'Erreur interne du serveur.' })
}
