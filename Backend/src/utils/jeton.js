import jwt from 'jsonwebtoken'

const secret = () => {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is missing from the environment.')
  return process.env.JWT_SECRET
}

export function signerJeton(utilisateur) {
  return jwt.sign({ role: utilisateur.role }, secret(), {
    algorithm: 'HS256',
    subject: String(utilisateur.id),
    expiresIn: process.env.JWT_EXPIRES_IN || '2h',
  })
}

export const verifierJeton = (jeton) => jwt.verify(jeton, secret(), { algorithms: ['HS256'] })
