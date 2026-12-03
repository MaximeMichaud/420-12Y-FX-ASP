import bcrypt from 'bcrypt'
import { sequelize, User, Client, Entreprise } from '../src/models/index.js'

const MOT_DE_PASSE = 'Password123!'

// Les coordonnées des adresses sont écrites ici : le script n’appelle pas Nominatim.
const comptes = [
  {
    courriel: 'a@example.com',
    role: 'client',
    client: {
      prenom: 'Alice',
      nom: 'Tremblay',
      telephone: '4185550201',
      adresse: '1050, avenue Cartier, Québec (Québec) G1R 2S6',
      latitude: 46.803497,
      longitude: -71.226036,
    },
  },
  {
    courriel: 'b@example.com',
    role: 'client',
    client: {
      prenom: 'Benoît',
      nom: 'Gagnon',
      telephone: '4185550202',
      adresse: '2600, boulevard Laurier, Québec (Québec) G1V 4T3',
      latitude: 46.771824,
      longitude: -71.282172,
    },
  },
  {
    courriel: 'ent1@example.com',
    role: 'entreprise',
    entreprise: {
      nom: 'Garage Saint-Roch',
      adresse: '425, rue Saint-Joseph Est, Québec (Québec) G1K 3B6',
      telephone: '4185550101',
      description: 'Entretien et réparation automobile au centre-ville de Québec.',
      logo: 'garage-saint-roch.png',
      latitude: 46.81424,
      longitude: -71.224197,
    },
  },
  {
    courriel: 'ent2@example.com',
    role: 'entreprise',
    entreprise: {
      nom: 'Salon Limoilou',
      adresse: '800, 3e Avenue, Québec (Québec) G1L 2W7',
      telephone: '4185550102',
      description: 'Coiffure et soins pour toute la famille.',
      logo: 'salon-limoilou.png',
      latitude: 46.825728,
      longitude: -71.228868,
    },
  },
  {
    courriel: 'ent3@example.com',
    role: 'entreprise',
    entreprise: {
      nom: 'Garage Plateau',
      adresse: '4200, rue Saint-Denis, Montréal (Québec) H2J 2K8',
      telephone: '5145550103',
      description: 'Mécanique générale et pneus sur le Plateau-Mont-Royal.',
      latitude: 45.521656,
      longitude: -73.578559,
    },
  },
  // Le rôle admin est donné directement par ce script, jamais par l’API.
  { courriel: 'admin@example.com', role: 'admin' },
  { courriel: 'inactif@example.com', role: 'client', actif: false, client: { prenom: 'Inès', nom: 'Dufour' } },
]

await sequelize.sync()

for (const { client, entreprise, ...compte } of comptes) {
  // findOrCreate : relancer le script ne crée pas de doublon.
  const [utilisateur] = await User.findOrCreate({
    where: { courriel: compte.courriel },
    defaults: { ...compte, motDePasse: await bcrypt.hash(MOT_DE_PASSE, 10) },
  })
  if (client) {
    await Client.findOrCreate({ where: { userId: utilisateur.id }, defaults: client })
  }
  if (entreprise) {
    await Entreprise.findOrCreate({ where: { userId: utilisateur.id }, defaults: entreprise })
  }
}

console.log('Données de démonstration prêtes.')
await sequelize.close()
