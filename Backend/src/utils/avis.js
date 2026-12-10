import { col, fn } from 'sequelize'
import { Avis, RendezVous } from '../models/index.js'

// La note moyenne et le nombre d’avis de chaque service : { 4: { moyenne: 4.5, nombre: 2 } }.
// Un avis n’a pas de serviceId : son service se retrouve par son rendez-vous, d’où la jointure.
// Seuls les avis actifs comptent. Un service sans avis est absent du résultat.
export async function notesParService(serviceIds) {
  const lignes = await Avis.findAll({
    attributes: [
      [col('rendezVous.serviceId'), 'serviceId'],
      [fn('AVG', col('note')), 'moyenne'],
      [fn('COUNT', col('note')), 'nombre'],
    ],
    where: { actif: true },
    include: { model: RendezVous, as: 'rendezVous', attributes: [], where: { serviceId: serviceIds } },
    group: ['rendezVous.serviceId'],
    raw: true,
  })
  const notes = {}
  for (const { serviceId, moyenne, nombre } of lignes) {
    // Arrondie à 0,1 : 4,333 devient 4,3.
    notes[serviceId] = { moyenne: Math.round(Number(moyenne) * 10) / 10, nombre: Number(nombre) }
  }
  return notes
}
