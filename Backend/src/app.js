import express from 'express'
import authRoutes from './routes/auth.js'
import profilRoutes from './routes/profil.js'
import adminRoutes from './routes/admin.js'
import { gererErreurs, routeIntrouvable } from './middlewares/gererErreurs.js'

const app = express()

app.disable('x-powered-by')
app.use(express.json({ limit: '100kb' }))

app.get('/api/health', (_req, res) => {
  res.set('Cache-Control', 'no-store').json({ status: 'ok' })
})

app.use('/api/auth', authRoutes)
app.use('/api/profil', profilRoutes)
app.use('/api/admin', adminRoutes)

app.use('/api', routeIntrouvable)
app.use(gererErreurs)

export default app
