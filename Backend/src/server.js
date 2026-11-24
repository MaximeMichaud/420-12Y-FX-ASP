import express from 'express'

const app = express()
const port = Number(process.env.PORT || 3000)

app.get('/api/health', (_req, res) => {
  res.set('Cache-Control', 'no-store').json({ status: 'ok' })
})

app.listen(port, '127.0.0.1', () => {
  console.log(`API disponible sur http://127.0.0.1:${port}`)
})
