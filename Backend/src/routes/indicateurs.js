import { Router } from 'express'
import { Op, col, fn } from 'sequelize'
import { RendezVous, Service } from '../models/index.js'
import { authentifier, autoriser } from '../middlewares/auth.js'
import { notesParService } from '../utils/avis.js'
import { entrepriseConnectee } from '../utils/comptes.js'
import { terminerEchus } from '../utils/statuts.js'
import { estVide, lireJour, rejeterInvalides } from '../utils/validation.js'

const router = Router()

const OBLIGATOIRE = 'Ce champ est obligatoire.'

// Le tableau de bord de l’entreprise connectée, du jour du au jour au compris.
// Un rendez-vous compte dans la période si son début y tombe.
router.get('/', authentifier, autoriser('entreprise'), async (req, res) => {
  const { du, au } = req.query
  const [jourDu, jourAu] = [lireJour(du), lireJour(au)]
  const erreurJour = (valeur, date) => (estVide(valeur) ? OBLIGATOIRE : date ? null : 'Date attendue au format AAAA-MM-JJ.')
  const erreurs = { du: erreurJour(du, jourDu), au: erreurJour(au, jourAu) }
  if (jourDu && jourAu && jourAu < jourDu) erreurs.au = 'La date de fin doit suivre la date de début.'
  rejeterInvalides(erreurs)

  // Avant de compter : un rendez-vous confirmé dont la fin est passée devient une prestation terminée.
  await terminerEchus()
  const entreprise = await entrepriseConnectee(req)
  // La période finit à minuit, le lendemain du jour au : ce jour est compris en entier.
  const finPeriode = new Date(jourAu.getFullYear(), jourAu.getMonth(), jourAu.getDate() + 1)

  // La base fait les calculs (COUNT, SUM, GROUP BY) : une ligne par statut, avec le nombre de rendez-vous
  // et la somme des prix de leurs services. Le where sur le service ne garde que ceux de cette entreprise.
  const lignes = await RendezVous.findAll({
    attributes: ['statut', [fn('COUNT', col('RendezVous.id')), 'nombre'], [fn('SUM', col('service.prix')), 'prix']],
    where: { debut: { [Op.gte]: jourDu, [Op.lt]: finPeriode } },
    include: { model: Service, as: 'service', attributes: [], where: { entrepriseId: entreprise.id } },
    group: ['statut'],
    raw: true,
  })
  // Un statut sans rendez-vous n’a pas de ligne : il reste à 0.
  const parStatut = { confirme: 0, annule: 0, termine: 0 }
  let revenusEstimes = 0
  for (const { statut, nombre, prix } of lignes) {
    parStatut[statut] = Number(nombre)
    // Seules les prestations terminées rapportent : les rendez-vous annulés ou à venir sont exclus.
    // Estimés : aucun paiement n’est enregistré, et le prix est celui du service aujourd’hui.
    if (statut === 'termine') revenusEstimes = Number(prix)
  }
  const total = parStatut.confirme + parStatut.annule + parStatut.termine

  // La note de chaque service est celle que voient les clients : elle ne dépend pas de la période.
  const services = await Service.findAll({ where: { entrepriseId: entreprise.id }, attributes: ['id', 'nom'], order: [['nom', 'ASC']] })
  const notes = await notesParService(services.map((service) => service.id))

  res.json({
    total,
    parStatut,
    revenusEstimes,
    // 1 rendez-vous annulé sur 4 : 0,25. Sans rendez-vous, le taux est 0.
    tauxAnnulation: total === 0 ? 0 : parStatut.annule / total,
    notes: services.map(({ id, nom }) => ({ id, nom, moyenne: notes[id]?.moyenne ?? null, nombre: notes[id]?.nombre ?? 0 })),
  })
})

export default router
