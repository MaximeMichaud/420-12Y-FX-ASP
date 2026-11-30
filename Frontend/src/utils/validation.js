const COURRIEL = /^[^\s@]+@([^\s@.]+\.)+[^\s@.]{2,}$/

export const OBLIGATOIRE = 'Ce champ est obligatoire.'
export const REGLE_MOT_DE_PASSE = 'Au moins 8 caractères, dont une majuscule, une minuscule, un chiffre et un symbole.'
const MOT_DE_PASSE_TROP_LONG = 'Le mot de passe est trop long : 72 caractères au maximum, les lettres accentuées comptent double.'

export const estVide = (valeur) => !valeur || !String(valeur).trim()
export const courrielValide = (valeur) => COURRIEL.test(String(valeur).trim())
export const telephoneValide = (valeur) => /^[\d\s().+-]+$/.test(valeur) && String(valeur).replace(/\D/g, '').length === 10

// Same rules as the API. bcrypt ignores everything after 72 bytes, so a longer password is refused.
export function erreurMotDePasse(valeur) {
  const conforme =
    typeof valeur === 'string' &&
    valeur.length >= 8 &&
    /[a-z]/.test(valeur) &&
    /[A-Z]/.test(valeur) &&
    /\d/.test(valeur) &&
    /[^A-Za-z0-9]/.test(valeur)
  if (!conforme) return REGLE_MOT_DE_PASSE
  return new TextEncoder().encode(valeur).length > 72 ? MOT_DE_PASSE_TROP_LONG : null
}

export function formaterTelephone(valeur) {
  const chiffres = String(valeur ?? '').replace(/\D/g, '')
  return chiffres.length === 10 ? `${chiffres.slice(0, 3)} ${chiffres.slice(3, 6)}-${chiffres.slice(6)}` : valeur
}
