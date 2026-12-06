import bcrypt from 'bcrypt'
import { sequelize, User, Client, Entreprise, Categorie, Service, Disponibilite } from '../src/models/index.js'

const MOT_DE_PASSE = 'Password123!'
const CATEGORIES = ['Coiffure', 'Mécanique', 'Pneus', 'Soins esthétiques']
// Jours numérotés comme dans l’API : 1 = lundi, …, 6 = samedi.
const LUNDI_AU_VENDREDI = [1, 2, 3, 4, 5]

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
      siteWeb: 'https://garage-saint-roch.example.com',
      logo: 'garage-saint-roch.png',
      latitude: 46.81424,
      longitude: -71.224197,
    },
    // Durée et délais en minutes ; sans eux, le service prend 45 min, 4 h et 2 h.
    // La coupe est hors du secteur habituel d’un garage : toute catégorie active est permise.
    services: [
      { nom: 'Changement d’huile', categorie: 'Mécanique', prix: 69.95, duree: 30, description: 'Huile synthétique et filtre, avec inspection visuelle.' },
      { nom: 'Pose de pneus d’hiver', categorie: 'Pneus', prix: 89.95, duree: 60, delaiReservation: 1440, delaiAnnulation: 1440 },
      { nom: 'Coupe homme', categorie: 'Coiffure', prix: 25, duree: 30, delaiReservation: 60, delaiAnnulation: 60, description: 'Notre barbier vous coiffe pendant l’entretien de votre auto.' },
    ],
    // Fermé le midi : deux plages par jour.
    horaires: [
      { jours: LUNDI_AU_VENDREDI, heureDebut: '08:00', heureFin: '12:00' },
      { jours: LUNDI_AU_VENDREDI, heureDebut: '13:00', heureFin: '17:00' },
    ],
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
    services: [
      { nom: 'Coupe femme', categorie: 'Coiffure', prix: 55, duree: 60 },
      { nom: 'Coloration', categorie: 'Coiffure', prix: 95, duree: 120, delaiReservation: 2880, delaiAnnulation: 1440, description: 'Consultation, coloration et mise en plis.' },
      { nom: 'Manucure', categorie: 'Soins esthétiques', prix: 35 },
    ],
    horaires: [
      { jours: [2, 3, 4, 5], heureDebut: '09:00', heureFin: '18:00' },
      { jours: [6], heureDebut: '09:00', heureFin: '15:00' },
    ],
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
    // Changement d’huile aussi offert à Québec : il sert à démontrer le tri par prix et par distance.
    services: [
      { nom: 'Changement d’huile', categorie: 'Mécanique', prix: 59.95 },
      { nom: 'Permutation des pneus', categorie: 'Pneus', prix: 39.99, duree: 30 },
      { nom: 'Inspection avant achat', categorie: 'Mécanique', prix: 129, duree: 90, delaiReservation: 1440, delaiAnnulation: 1440, description: 'Rapport complet sur l’état d’un véhicule d’occasion.' },
    ],
    horaires: [
      { jours: LUNDI_AU_VENDREDI, heureDebut: '07:30', heureFin: '16:30' },
      { jours: [6], heureDebut: '08:00', heureFin: '12:00' },
    ],
  },
  // Le rôle admin est donné directement par ce script, jamais par l’API.
  { courriel: 'admin@example.com', role: 'admin' },
  { courriel: 'inactif@example.com', role: 'client', actif: false, client: { prenom: 'Inès', nom: 'Dufour' } },
]

await sequelize.sync()

// Les catégories passent en premier : chaque service en a besoin.
const categories = {}
for (const nom of CATEGORIES) {
  const [categorie] = await Categorie.findOrCreate({ where: { nom } })
  categories[nom] = categorie.id
}

for (const { client, entreprise, services = [], horaires = [], ...compte } of comptes) {
  // findOrCreate : relancer le script ne crée pas de doublon.
  const [utilisateur] = await User.findOrCreate({
    where: { courriel: compte.courriel },
    defaults: { ...compte, motDePasse: await bcrypt.hash(MOT_DE_PASSE, 10) },
  })
  if (client) {
    await Client.findOrCreate({ where: { userId: utilisateur.id }, defaults: client })
  }
  if (entreprise) {
    const [fiche] = await Entreprise.findOrCreate({ where: { userId: utilisateur.id }, defaults: entreprise })
    for (const { categorie, ...service } of services) {
      await Service.findOrCreate({ where: { entrepriseId: fiche.id, nom: service.nom }, defaults: { ...service, categorieId: categories[categorie] } })
    }
    for (const { jours, heureDebut, heureFin } of horaires) {
      for (const jourSemaine of jours) {
        await Disponibilite.findOrCreate({ where: { entrepriseId: fiche.id, jourSemaine, heureDebut, heureFin } })
      }
    }
  }
}

console.log('Données de démonstration prêtes.')
await sequelize.close()
