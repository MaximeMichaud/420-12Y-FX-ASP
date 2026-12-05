// L’API numérote les jours comme getDay() en JavaScript : 0 = dimanche, 6 = samedi.
export const JOURS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi']
// Au Québec, la semaine s’affiche du lundi au dimanche.
export const ORDRE_JOURS = [1, 2, 3, 4, 5, 6, 0]

// « 09:00:00 » devient « 9 h », et « 13:30:00 » devient « 13 h 30 ».
export function formaterHeure(heure) {
  const [heures, minutes] = heure.split(':')
  return minutes === '00' ? `${Number(heures)} h` : `${Number(heures)} h ${minutes}`
}
