const COURRIEL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const OBLIGATOIRE = 'Ce champ est obligatoire.'
export const REGLE_MOT_DE_PASSE = 'Au moins 8 caractères, dont une majuscule, une minuscule, un chiffre et un symbole.'

export const estVide = (valeur) => !valeur || !String(valeur).trim()
export const courrielValide = (valeur) => COURRIEL.test(String(valeur).trim())
export const telephoneValide = (valeur) => /^[\d\s().+-]+$/.test(valeur) && String(valeur).replace(/\D/g, '').length === 10

// Mêmes règles que l’API, pour afficher l’erreur avant d’envoyer le formulaire.
export function erreurMotDePasse(valeur) {
  const conforme =
    typeof valeur === 'string' &&
    valeur.length >= 8 &&
    /[a-z]/.test(valeur) &&
    /[A-Z]/.test(valeur) &&
    /\d/.test(valeur) &&
    /[^A-Za-z0-9]/.test(valeur)
  return conforme ? null : REGLE_MOT_DE_PASSE
}

export function formaterTelephone(valeur) {
  const chiffres = String(valeur ?? '').replace(/\D/g, '')
  return chiffres.length === 10 ? `${chiffres.slice(0, 3)} ${chiffres.slice(3, 6)}-${chiffres.slice(6)}` : valeur
}

// 25 devient « 25,00 $ », comme on l’écrit au Québec.
const PRIX = new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' })
export const formaterPrix = (valeur) => PRIX.format(valeur)
