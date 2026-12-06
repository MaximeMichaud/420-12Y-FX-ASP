// Fonction du document des enseignants « Calcul de distances » : bornes d’une zone carrée autour d’un point.
// On cherche dans ce carré plutôt que dans un cercle : quelques entreprises entre le cercle et le carré sont acceptées.
// Un degré de latitude vaut environ 111,2 km ; un degré de longitude rétrécit vers les pôles, d’où le cosinus.
export function obtenirZoneCarree(lat, lng, rayonKm) {
  const ecartLat = rayonKm / 111.2
  const ecartLng = rayonKm / 111.2 / Math.abs(Math.cos(lat * (Math.PI / 180)))
  return {
    latMin: lat - ecartLat,
    lngMin: lng - ecartLng,
    latMax: lat + ecartLat,
    lngMax: lng + ecartLng,
  }
}
