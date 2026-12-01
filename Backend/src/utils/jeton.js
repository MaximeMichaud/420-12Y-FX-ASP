import jwt from 'jsonwebtoken'

// Le jeton contient l’id du compte (sub) et son rôle. Il expire après 2 h par défaut.
export function signerJeton(utilisateur) {
  return jwt.sign({ sub: String(utilisateur.id), role: utilisateur.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '2h',
  })
}

export function verifierJeton(jeton) {
  return jwt.verify(jeton, process.env.JWT_SECRET)
}
