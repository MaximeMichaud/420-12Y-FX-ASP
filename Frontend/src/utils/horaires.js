// L’API numérote les jours comme getDay() en JavaScript : 0 = dimanche, 6 = samedi.
export const JOURS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi']
// Au Québec, la semaine s’affiche du lundi au dimanche.
export const ORDRE_JOURS = [1, 2, 3, 4, 5, 6, 0]

// « 09:00:00 » devient « 9 h », et « 13:30:00 » devient « 13 h 30 ».
export function formaterHeure(heure) {
  const [heures, minutes] = heure.split(':')
  return minutes === '00' ? `${Number(heures)} h` : `${Number(heures)} h ${minutes}`
}

// Une date de l’API (en UTC) affichée à l’heure locale, par exemple « 21 décembre 2026 à 09 h 00 ».
const DATE_HEURE = new Intl.DateTimeFormat('fr-CA', { day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' })
export const formaterDateHeure = (valeur) => DATE_HEURE.format(new Date(valeur))

// Une date locale au format attendu par l’API : « 2026-12-08 ».
export const jourIso = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

// « mardi 8 décembre »
const JOUR = new Intl.DateTimeFormat('fr-CA', { weekday: 'long', day: 'numeric', month: 'long' })
export const formaterJour = (valeur) => JOUR.format(new Date(valeur))

// L’heure d’un créneau, écrite comme les heures d’ouverture : « 9 h », « 14 h 30 ».
export function heureDe(valeur) {
  const date = new Date(valeur)
  return formaterHeure(`${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`)
}
