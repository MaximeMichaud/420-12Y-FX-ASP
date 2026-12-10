import { Router } from 'express'
import { Notification } from '../models/index.js'
import { authentifier } from '../middlewares/auth.js'
import HttpError from '../utils/HttpError.js'
import { lireIdentifiant } from '../utils/validation.js'

const router = Router()

// Le compte vient du jeton : chacun ne voit et ne marque que ses propres notifications.
router.use(authentifier)

// Les plus récentes d’abord. La cloche compte celles qui ne sont pas lues.
router.get('/', async (req, res) => {
  res.json(await Notification.findAll({ where: { userId: req.utilisateur.id }, order: [['id', 'DESC']] }))
})

// Tout marquer comme lu d’un seul coup.
router.patch('/lues', async (req, res) => {
  await Notification.update({ lue: true }, { where: { userId: req.utilisateur.id, lue: false } })
  res.status(204).end()
})

router.patch('/:id/lue', async (req, res) => {
  const notification = await Notification.findByPk(lireIdentifiant(req.params.id, 'Notification introuvable.'))
  if (!notification) throw new HttpError(404, 'Notification introuvable.')
  if (notification.userId !== req.utilisateur.id) throw new HttpError(403, 'Cette notification appartient à un autre compte.')
  await notification.update({ lue: true })
  res.json(notification)
})

export default router
