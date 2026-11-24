import bcrypt from 'bcrypt'
import { sequelize, User, Entreprise } from '../src/models/index.js'

const MOT_DE_PASSE = 'Password123!'

const comptes = [
  { prenom: 'Alice', nom: 'Tremblay', courriel: 'a@example.com', role: 'client' },
  { prenom: 'Benoît', nom: 'Gagnon', courriel: 'b@example.com', role: 'client' },
  {
    prenom: 'Julie',
    nom: 'Côté',
    courriel: 'ent1@example.com',
    role: 'entreprise',
    entreprise: {
      nom: 'Garage Saint-Roch',
      adresse: '425, rue Saint-Joseph Est, Québec (Québec) G1K 3B6',
      telephone: '4185550101',
      description: 'Entretien et réparation automobile au centre-ville de Québec.',
    },
  },
  {
    prenom: 'Marc',
    nom: 'Bouchard',
    courriel: 'ent2@example.com',
    role: 'entreprise',
    entreprise: {
      nom: 'Salon Limoilou',
      adresse: '800, 3e Avenue, Québec (Québec) G1L 2W7',
      telephone: '4185550102',
      description: 'Coiffure et soins pour toute la famille.',
    },
  },
  {
    prenom: 'Sophie',
    nom: 'Lavoie',
    courriel: 'ent3@example.com',
    role: 'entreprise',
    entreprise: {
      nom: 'Garage Plateau',
      adresse: '4200, rue Saint-Denis, Montréal (Québec) H2J 2K8',
      telephone: '5145550103',
      description: 'Mécanique générale et pneus sur le Plateau-Mont-Royal.',
    },
  },
  // The admin role is set directly by this script, never through the API.
  { prenom: 'Admin', nom: 'Plateforme', courriel: 'admin@example.com', role: 'admin' },
  { prenom: 'Inès', nom: 'Dufour', courriel: 'inactif@example.com', role: 'client', actif: false },
]

await sequelize.sync()

let crees = 0
await sequelize.transaction(async (transaction) => {
  for (const { entreprise, ...compte } of comptes) {
    const [utilisateur, cree] = await User.findOrCreate({
      where: { courriel: compte.courriel },
      defaults: { ...compte, motDePasse: await bcrypt.hash(MOT_DE_PASSE, 10) },
      transaction,
    })
    if (cree) crees += 1
    if (entreprise) {
      await Entreprise.findOrCreate({
        where: { userId: utilisateur.id },
        defaults: entreprise,
        transaction,
      })
    }
  }
})

console.log(`Données de démonstration prêtes : ${crees} compte(s) créé(s), ${comptes.length - crees} déjà présent(s).`)
await sequelize.close()
