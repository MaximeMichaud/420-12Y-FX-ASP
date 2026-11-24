import app from './app.js'
import { sequelize } from './models/index.js'

const port = Number(process.env.PORT || 3000)

await sequelize.authenticate()
await sequelize.sync()

app.listen(port, '127.0.0.1', () => {
  console.log(`API disponible sur http://127.0.0.1:${port}`)
})
