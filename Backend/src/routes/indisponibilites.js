import { Router } from 'express'
import { Op } from 'sequelize'
import { sequelize, Client, Indisponibilite, RendezVous, Service } from '../models/index.js'
import { authentifier, autoriser } from '../middlewares/auth.js'
import { entrepriseConnectee } from '../utils/comptes.js'
import HttpError from '../utils/HttpError.js'
import { decrire, notifier } from '../utils/notifications.js'
import { terminerEchus } from '../utils/statuts.js'
import { estVide, erreurTexte, lireIdentifiant, rejeterInvalides } from '../utils/validation.js'

const router = Router()

const OBLIGATOIRE = 'Ce champ est obligatoire.'

// Une date ISO, par exemple 2026-12-21T00:00:00.000Z, comme l’envoie l’interface.
function erreurDate(valeur) {
  if (estVide(valeur)) return OBLIGATOIRE
  return typeof valeur === 'string' && !Number.isNaN(Date.parse(valeur)) ? null : 'Date invalide.'
}

// Chaque entreprise ne voit et ne modifie que ses propres blocages.
router.use(authentifier, autoriser('entreprise'))

router.get('/', async (req, res) => {
  const entreprise = await entrepriseConnectee(req)
  res.json(await Indisponibilite.findAll({ where: { entrepriseId: entreprise.id }, order: [['debut', 'ASC']] }))
})

// Un blocage retire les créneaux libres de sa période et annule les rendez-vous déjà pris.
router.post('/', async (req, res) => {
  const { debut, fin, motif } = req.body ?? {}
  rejeterInvalides({
    debut: erreurDate(debut),
    fin: erreurDate(fin),
    motif: estVide(motif) ? null : erreurTexte(motif, 150),
  })
  rejeterInvalides({ fin: new Date(fin) > new Date(debut) ? null : 'La fin doit être après le début.' })

  // Avant d’annuler : un rendez-vous dont la fin est passée devient terminé et n’est donc pas touché.
  await terminerEchus()
  const entreprise = await entrepriseConnectee(req)
  const periode = { debut: new Date(debut), fin: new Date(fin) }
  // Le blocage, les annulations et leurs notifications réussissent ensemble ou pas du tout.
  const resultat = await sequelize.transaction(async (transaction) => {
    const blocage = await Indisponibilite.create(
      { entrepriseId: entreprise.id, ...periode, motif: estVide(motif) ? null : motif.trim() },
      { transaction },
    )
    // Même règle de chevauchement que pour les créneaux : le rendez-vous commence avant la fin du blocage et finit après son début.
    const touches = await RendezVous.findAll({
      where: { statut: 'confirme', debut: { [Op.lt]: periode.fin }, fin: { [Op.gt]: periode.debut } },
      include: [
        // Le where sur le service ne garde que les rendez-vous de cette entreprise.
        { model: Service, as: 'service', attributes: ['nom'], where: { entrepriseId: entreprise.id } },
        { model: Client, as: 'client', attributes: ['userId'] },
      ],
      transaction,
    })
    // Chaque client touché est averti dans sa cloche.
    for (const rendezVous of touches) {
      await rendezVous.update({ statut: 'annule' }, { transaction })
      const message = `${entreprise.nom} a annulé votre rendez-vous : ${decrire(rendezVous.service.nom, rendezVous.debut)}.`
      await notifier(rendezVous.client.userId, 'annulation', message, rendezVous.id, transaction)
    }
    return { ...blocage.toJSON(), rendezVousAnnules: touches.length }
  })
  res.status(201).json(resultat)
})

router.delete('/:id', async (req, res) => {
  const blocage = await Indisponibilite.findByPk(lireIdentifiant(req.params.id, 'Blocage introuvable.'))
  if (!blocage) throw new HttpError(404, 'Blocage introuvable.')
  const entreprise = await entrepriseConnectee(req)
  if (blocage.entrepriseId !== entreprise.id) throw new HttpError(403, 'Ce blocage appartient à une autre entreprise.')
  await blocage.destroy()
  res.status(204).end()
})

export default router
