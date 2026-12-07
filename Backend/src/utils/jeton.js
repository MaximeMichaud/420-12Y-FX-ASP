import jwt from 'jsonwebtoken'

// Le jeton contient seulement l’id du compte (sub) : le rôle est relu dans la base à chaque requête. Il expire après 2 h par défaut.
export function signerJeton(utilisateur) {
  return jwt.sign({ sub: String(utilisateur.id) }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '2h',
  })
}

export function verifierJeton(jeton) {
  return jwt.verify(jeton, process.env.JWT_SECRET)
}
