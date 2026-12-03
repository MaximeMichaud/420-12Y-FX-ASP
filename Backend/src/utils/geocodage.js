import HttpError from './HttpError.js'

// Nominatim (OpenStreetMap) transforme une adresse en latitude et longitude.
const URL_NOMINATIM = 'https://nominatim.openstreetmap.org/search'

// champ : le nom du champ signalé si l’adresse est introuvable, par exemple « entreprise.adresse ».
export async function geocoder(adresse, champ) {
  // L’adresse du client est facultative : sans adresse, pas de position.
  if (!adresse) return { latitude: null, longitude: null }
  const parametres = new URLSearchParams({ q: adresse, format: 'jsonv2', countrycodes: 'ca', limit: '1' })
  let lieux
  try {
    const reponse = await fetch(`${URL_NOMINATIM}?${parametres}`, {
      // Nominatim refuse les requêtes qui n’identifient pas l’application.
      headers: { 'User-Agent': 'gestion-rdv/1.0 (projet scolaire)' },
      signal: AbortSignal.timeout(5000),
    })
    if (!reponse.ok) throw new Error()
    lieux = await reponse.json()
  } catch {
    throw new HttpError(503, 'La localisation de l’adresse est indisponible. Réessayez plus tard.')
  }
  // place_rank 26 ou plus : une rue ou une adresse civique. En dessous, c’est trop vague (une ville, une région).
  const lieu = lieux[0]
  if (!lieu || lieu.place_rank < 26) {
    throw new HttpError(422, 'Certaines valeurs sont invalides.', { [champ]: 'Adresse introuvable.' })
  }
  return { latitude: Number(lieu.lat), longitude: Number(lieu.lon) }
}
