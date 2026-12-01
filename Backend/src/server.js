import app from './app.js'
import { sequelize } from './models/index.js'

// Docker Compose met HOST=0.0.0.0 pour que le conteneur web puisse joindre l’API.
const host = process.env.HOST || '127.0.0.1'
const port = Number(process.env.PORT || 3000)

await sequelize.authenticate()
await sequelize.sync()

app.listen(port, host, () => {
  console.log(`API disponible sur http://${host}:${port}`)
})
