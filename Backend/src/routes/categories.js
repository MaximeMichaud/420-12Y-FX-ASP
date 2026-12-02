import { Router } from 'express'
import { Categorie } from '../models/index.js'

const router = Router()

// Route publique : seulement les catégories actives, pour le filtre de recherche.
router.get('/', async (_req, res) => {
  res.json(await Categorie.findAll({ where: { actif: true }, attributes: ['id', 'nom'], order: [['nom', 'ASC']] }))
})

export default router
