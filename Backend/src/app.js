import express from 'express'
import authRoutes from './routes/auth.js'
import profilRoutes from './routes/profil.js'
import adminRoutes from './routes/admin.js'
import categoriesRoutes from './routes/categories.js'
import servicesRoutes from './routes/services.js'
import disponibilitesRoutes from './routes/disponibilites.js'
import indisponibilitesRoutes from './routes/indisponibilites.js'
import entreprisesRoutes from './routes/entreprises.js'
import rendezVousRoutes from './routes/rendezVous.js'
import calendrierRoutes from './routes/calendrier.js'
import notificationsRoutes from './routes/notifications.js'
import avisRoutes from './routes/avis.js'
import indicateursRoutes from './routes/indicateurs.js'
import { gererErreurs, routeIntrouvable } from './middlewares/gererErreurs.js'
import { DOSSIER_LOGOS, LOGOS_DEMO } from './utils/logos.js'

const app = express()

app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.use('/api/auth', authRoutes)
app.use('/api/profil', profilRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/categories', categoriesRoutes)
app.use('/api/services', servicesRoutes)
app.use('/api/disponibilites', disponibilitesRoutes)
app.use('/api/indisponibilites', indisponibilitesRoutes)
app.use('/api/entreprises', entreprisesRoutes)
app.use('/api/rendez-vous', rendezVousRoutes)
app.use('/api/calendrier', calendrierRoutes)
app.use('/api/notifications', notificationsRoutes)
app.use('/api/indicateurs', indicateursRoutes)
// Les avis ne sont pas sous une seule adresse : le routeur porte ses chemins complets, comme /rendez-vous/:id/avis.
app.use('/api', avisRoutes)

// Un logo introuvable parmi les logos téléversés est cherché parmi ceux de démonstration.
app.use('/uploads/logos', express.static(DOSSIER_LOGOS), express.static(LOGOS_DEMO))
app.use('/api', routeIntrouvable)
app.use(gererErreurs)

export default app
