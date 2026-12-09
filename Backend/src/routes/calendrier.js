import { Router } from 'express'
import { Op } from 'sequelize'
import { Client, Disponibilite, Indisponibilite, RendezVous, Service } from '../models/index.js'
import { authentifier, autoriser } from '../middlewares/auth.js'
import { entrepriseConnectee } from '../utils/comptes.js'
import { terminerEchus } from '../utils/statuts.js'
import { estVide, lireJour, rejeterInvalides } from '../utils/validation.js'

const router = Router()

const OBLIGATOIRE = 'Ce champ est obligatoire.'

// Le calendrier de l’entreprise connectée, du jour debut au jour fin compris, 31 jours au plus : un mois complet.
// La vue par semaine et la vue par mois lisent la même réponse : rendez-vous, blocages et heures d’ouverture.
router.get('/', authentifier, autoriser('entreprise'), async (req, res) => {
  const { debut, fin } = req.query
  const [jourDebut, jourFin] = [lireJour(debut), lireJour(fin)]
  const erreurJour = (valeur, date) => (estVide(valeur) ? OBLIGATOIRE : date ? null : 'Date attendue au format AAAA-MM-JJ.')
  const erreurs = { debut: erreurJour(debut, jourDebut), fin: erreurJour(fin, jourFin) }
  if (jourDebut && jourFin) {
    // Math.round : un jour de changement d’heure dure 23 ou 25 heures.
    const jours = Math.round((jourFin - jourDebut) / (24 * 60 * 60 * 1000)) + 1
    if (jours < 1) erreurs.fin = 'La date de fin doit suivre la date de début.'
    else if (jours > 31) erreurs.fin = '31 jours au plus.'
  }
  rejeterInvalides(erreurs)

  await terminerEchus()
  const entreprise = await entrepriseConnectee(req)
  // La période finit à minuit, le lendemain du jour fin : ce jour est compris en entier.
  const finPeriode = new Date(jourFin.getFullYear(), jourFin.getMonth(), jourFin.getDate() + 1)
  // Même règle que pour les créneaux : chevaucher la période, c’est commencer avant sa fin et finir après son début.
  const pendant = { debut: { [Op.lt]: finPeriode }, fin: { [Op.gt]: jourDebut } }

  // Les rendez-vous annulés sont compris : le calendrier montre leur statut.
  const rendezVous = await RendezVous.findAll({
    where: pendant,
    attributes: ['id', 'debut', 'fin', 'statut'],
    include: [
      // Le where sur le service ne garde que les rendez-vous de cette entreprise.
      { model: Service, as: 'service', attributes: ['id', 'nom', 'duree', 'prix'], where: { entrepriseId: entreprise.id } },
      { model: Client, as: 'client', attributes: ['id', 'prenom', 'nom'] },
    ],
    order: [['debut', 'ASC']],
  })
  const blocages = await Indisponibilite.findAll({
    where: { entrepriseId: entreprise.id, ...pendant },
    attributes: ['id', 'debut', 'fin', 'motif'],
    order: [['debut', 'ASC']],
  })
  // Les heures d’ouverture sont les mêmes chaque semaine : elles ne dépendent pas de la période.
  const plages = await Disponibilite.findAll({
    where: { entrepriseId: entreprise.id },
    attributes: ['id', 'jourSemaine', 'heureDebut', 'heureFin'],
    order: [['jourSemaine', 'ASC'], ['heureDebut', 'ASC']],
  })
  res.json({ rendezVous, blocages, plages })
})

export default router
