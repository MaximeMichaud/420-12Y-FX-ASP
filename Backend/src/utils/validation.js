import HttpError from './HttpError.js'

const COURRIEL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const TELEPHONE = /^[\d\s().+-]+$/

export const estVide = (valeur) => valeur === undefined || valeur === null || (typeof valeur === 'string' && valeur.trim() === '')

export function champsManquants(source, champs, prefixe = '') {
  const manquants = {}
  for (const champ of champs) {
    if (estVide(source[champ])) manquants[prefixe + champ] = 'Ce champ est obligatoire.'
  }
  return manquants
}

export function exigerChamps(manquants) {
  if (Object.keys(manquants).length > 0) throw new HttpError(400, 'Des champs obligatoires sont manquants.', manquants)
}

export function rejeterInvalides(erreurs) {
  const invalides = {}
  for (const champ in erreurs) {
    if (erreurs[champ]) invalides[champ] = erreurs[champ]
  }
  if (Object.keys(invalides).length > 0) throw new HttpError(422, 'Certaines valeurs sont invalides.', invalides)
}

export function erreurTexte(valeur, maximum) {
  if (typeof valeur !== 'string') return 'Format invalide.'
  return valeur.trim().length > maximum ? `${maximum} caractères au maximum.` : null
}

// Absent, le champ garde sa valeur ; présent, ce doit être un nombre entier de minutes.
export function erreurMinutes(valeur, minimum, maximum) {
  if (valeur === undefined) return null
  return Number.isInteger(valeur) && valeur >= minimum && valeur <= maximum ? null : `Nombre entier de minutes entre ${minimum} et ${maximum}.`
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
  return conforme ? null : 'Au moins 8 caractères, dont une majuscule, une minuscule, un chiffre et un symbole.'
}

export function erreurTelephone(valeur) {
  if (typeof valeur !== 'string' || !TELEPHONE.test(valeur)) return 'Le téléphone doit contenir 10 chiffres.'
  return valeur.replace(/\D/g, '').length === 10 ? null : 'Le téléphone doit contenir 10 chiffres.'
}

// Seules les adresses http et https deviennent des liens : « javascript:alert(1) » est refusé.
export function erreurSiteWeb(valeur) {
  if (typeof valeur !== 'string') return 'Format invalide.'
  if (valeur.trim().length > 255) return '255 caractères au maximum.'
  const url = URL.parse(valeur.trim())
  return url && ['http:', 'https:'].includes(url.protocol) ? null : 'Adresse web invalide, par exemple https://www.example.com.'
}

export const normaliserCourriel = (valeur) => valeur.trim().toLowerCase()

export function lireIdentifiant(valeur, message = 'Utilisateur introuvable.') {
  if (!/^\d{1,10}$/.test(valeur)) throw new HttpError(404, message)
  return Number(valeur)
}

// « 2026-12-08 » devient le 8 décembre à minuit, heure du Québec ; null si le format n’est pas AAAA-MM-JJ.
// Pas new Date('2026-12-08') : une date seule est lue en UTC, ce qui donne le 7 décembre à 19 h au Québec.
export function lireJour(valeur) {
  if (typeof valeur !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valeur)) return null
  const [annee, mois, jour] = valeur.split('-').map(Number)
  return new Date(annee, mois - 1, jour)
}
