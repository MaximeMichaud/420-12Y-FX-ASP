import app from './app.js'
import { sequelize } from './models/index.js'

// Docker Compose sets HOST=0.0.0.0 so the web container can reach the API.
const host = process.env.HOST || '127.0.0.1'
const port = Number(process.env.PORT || 3000)

await sequelize.authenticate()
await sequelize.sync()

app.listen(port, host, () => {
  console.log(`API disponible sur http://${host}:${port}`)
})
