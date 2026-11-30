import HttpError from './HttpError.js'

const COURRIEL = /^[^\s@]+@([^\s@.]+\.)+[^\s@.]{2,}$/
const TELEPHONE = /^[\d\s().+-]+$/

export const objet = (valeur) => (valeur && typeof valeur === 'object' && !Array.isArray(valeur) ? valeur : {})
export const estVide = (valeur) => valeur === undefined || valeur === null || (typeof valeur === 'string' && valeur.trim() === '')

export function champsManquants(source, champs, prefixe = '') {
  return Object.fromEntries(champs.filter((champ) => estVide(source[champ])).map((champ) => [prefixe + champ, 'Ce champ est obligatoire.']))
}

export function exigerChamps(manquants) {
  if (Object.keys(manquants).length) throw new HttpError(400, 'Des champs obligatoires sont manquants.', manquants)
}

export function rejeterInvalides(erreurs) {
  const invalides = Object.fromEntries(Object.entries(erreurs).filter(([, message]) => message))
  if (Object.keys(invalides).length) throw new HttpError(422, 'Certaines valeurs sont invalides.', invalides)
}

export function erreurTexte(valeur, maximum) {
  if (typeof valeur !== 'string') return 'Format invalide.'
  return valeur.trim().length > maximum ? `${maximum} caractères au maximum.` : null
}

export function erreurCourriel(valeur) {
  return typeof valeur === 'string' && valeur.length <= 255 && COURRIEL.test(valeur.trim()) ? null : 'Adresse courriel invalide.'
}

export function erreurMotDePasse(valeur) {
  const conforme =
    typeof valeur === 'string' &&
    valeur.length >= 8 &&
    /[a-z]/.test(valeur) &&
    /[A-Z]/.test(valeur) &&
    /\d/.test(valeur) &&
    /[^A-Za-z0-9]/.test(valeur)
  if (!conforme) return 'Au moins 8 caractères, dont une majuscule, une minuscule, un chiffre et un symbole.'
  // bcrypt ignores everything after 72 bytes, so a longer password would not be checked in full.
  return Buffer.byteLength(valeur) > 72 ? 'Le mot de passe est trop long : 72 caractères au maximum, les lettres accentuées comptent double.' : null
}

export function erreurTelephone(valeur) {
  if (typeof valeur !== 'string' || !TELEPHONE.test(valeur)) return 'Le téléphone doit contenir 10 chiffres.'
  return valeur.replace(/\D/g, '').length === 10 ? null : 'Le téléphone doit contenir 10 chiffres.'
}

export const normaliserCourriel = (valeur) => valeur.trim().toLowerCase()

export function lireIdentifiant(valeur) {
  if (!/^\d{1,10}$/.test(valeur)) throw new HttpError(404, 'Utilisateur introuvable.')
  return Number(valeur)
}
