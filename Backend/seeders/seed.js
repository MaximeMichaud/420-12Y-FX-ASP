import bcrypt from 'bcrypt'
import { sequelize, User, Client, Entreprise, Categorie, Service, Disponibilite, RendezVous, Avis } from '../src/models/index.js'
import autresEntreprises from './entreprises.js'

// Comme dans server.js : les heures des rendez-vous sont celles du Québec, même dans Docker (UTC).
process.env.TZ = 'America/Toronto'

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
    // Durée en minutes ; sans elle, le service prend 45 min.
    // La coupe est hors du secteur habituel d’un garage : toute catégorie active est permise.
    services: [
      { nom: 'Changement d’huile', categorie: 'Mécanique', prix: 69.95, duree: 30, description: 'Huile synthétique et filtre, avec inspection visuelle.' },
      { nom: 'Pose de pneus d’hiver', categorie: 'Pneus', prix: 89.95, duree: 60 },
      { nom: 'Coupe homme', categorie: 'Coiffure', prix: 25, duree: 30, description: 'Notre barbier vous coiffe pendant l’entretien de votre auto.' },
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
      // Délais en minutes, pour tous ses services : 24 h pour réserver comme pour annuler. Sans eux, 4 h et 2 h.
      delaiReservation: 1440,
      delaiAnnulation: 1440,
    },
    services: [
      { nom: 'Coupe femme', categorie: 'Coiffure', prix: 55, duree: 60 },
      { nom: 'Coloration', categorie: 'Coiffure', prix: 95, duree: 120, description: 'Consultation, coloration et mise en plis.' },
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
    // Changement d’huile aussi offert à Québec : il sert à démontrer le tri par prix et le filtre par distance.
    services: [
      { nom: 'Changement d’huile', categorie: 'Mécanique', prix: 59.95 },
      { nom: 'Permutation des pneus', categorie: 'Pneus', prix: 39.99, duree: 30 },
      { nom: 'Inspection avant achat', categorie: 'Mécanique', prix: 129, duree: 90, description: 'Rapport complet sur l’état d’un véhicule d’occasion.' },
    ],
    horaires: [
      { jours: LUNDI_AU_VENDREDI, heureDebut: '07:30', heureFin: '16:30' },
      { jours: [6], heureDebut: '08:00', heureFin: '12:00' },
    ],
  },
  // Le rôle admin est donné directement par ce script, jamais par l’API.
  { courriel: 'admin@example.com', role: 'admin' },
  // Désactivé par l’administrateur : ce compte ne peut pas se réactiver lui-même.
  { courriel: 'inactif@example.com', role: 'client', actif: false, desactiveParAdmin: true, client: { prenom: 'Inès', nom: 'Dufour' } },
  // Ajoutées à la fin : les comptes ci-dessus gardent leurs identifiants.
  ...autresEntreprises,
]

// Jour : nombre de jours à partir d’aujourd’hui (négatif = passé). Les trois statuts sont représentés.
// avis : l’appréciation laissée par le client. Le premier rendez-vous d’Alice n’en a pas : elle peut le noter pendant une démonstration.
const rendezVous = [
  { client: 'a@example.com', entreprise: 'ent1@example.com', service: 'Changement d’huile', jour: -14, heure: '09:00', statut: 'termine' },
  { client: 'b@example.com', entreprise: 'ent2@example.com', service: 'Coupe femme', jour: -10, heure: '10:00', statut: 'termine', avis: { note: 4, commentaire: 'Belle coupe, mais un peu d’attente à l’arrivée.' } },
  // Avis désactivé par l’administrateur : il ne compte pas dans la moyenne et n’est plus affiché.
  { client: 'a@example.com', entreprise: 'ent3@example.com', service: 'Permutation des pneus', jour: -7, heure: '13:00', statut: 'termine', avis: { note: 1, commentaire: 'Des incompétents, n’y allez surtout pas !', actif: false } },
  { client: 'b@example.com', entreprise: 'ent1@example.com', service: 'Pose de pneus d’hiver', jour: -5, heure: '14:00', statut: 'annule' },
  { client: 'a@example.com', entreprise: 'ent2@example.com', service: 'Manucure', jour: 2, heure: '11:00', statut: 'annule' },
  { client: 'b@example.com', entreprise: 'ent1@example.com', service: 'Coupe homme', jour: 3, heure: '10:00', statut: 'confirme' },
  { client: 'a@example.com', entreprise: 'ent2@example.com', service: 'Coloration', jour: 4, heure: '13:00', statut: 'confirme' },
  { client: 'a@example.com', entreprise: 'ent1@example.com', service: 'Changement d’huile', jour: 6, heure: '09:30', statut: 'confirme' },
  { client: 'b@example.com', entreprise: 'ent3@example.com', service: 'Inspection avant achat', jour: 7, heure: '10:00', statut: 'confirme' },
  { client: 'a@example.com', entreprise: 'ent2@example.com', service: 'Coupe femme', jour: 9, heure: '15:00', statut: 'confirme' },
  { client: 'b@example.com', entreprise: 'ent3@example.com', service: 'Changement d’huile', jour: 11, heure: '08:00', statut: 'confirme' },
  // Ajoutés à la fin : les rendez-vous ci-dessus gardent leurs identifiants. Deux avis pour la Coupe femme : sa moyenne est 4,5.
  { client: 'b@example.com', entreprise: 'ent1@example.com', service: 'Changement d’huile', jour: -21, heure: '10:30', statut: 'termine', avis: { note: 5, commentaire: 'Rapide et bien fait.' } },
  { client: 'a@example.com', entreprise: 'ent2@example.com', service: 'Coupe femme', jour: -17, heure: '14:00', statut: 'termine', avis: { note: 5 } },
]

// Avance au besoin jusqu’à un mardi, mercredi, jeudi ou vendredi : les trois entreprises de ces rendez-vous sont alors ouvertes.
function dateDemo(jour, heure) {
  const date = new Date()
  date.setDate(date.getDate() + jour)
  while (date.getDay() < 2 || date.getDay() > 5) date.setDate(date.getDate() + 1)
  const [h, m] = heure.split(':')
  date.setHours(Number(h), Number(m), 0, 0)
  return date
}

await sequelize.sync()

// Les catégories passent en premier : chaque service en a besoin.
const categories = {}
for (const nom of CATEGORIES) {
  const [categorie] = await Categorie.findOrCreate({ where: { nom } })
  categories[nom] = categorie.id
}

// Fiches retrouvées par courriel, puis services par nom : les rendez-vous en ont besoin.
const clients = {}
const servicesCrees = {}
for (const { client, entreprise, services, horaires, ...compte } of comptes) {
  // findOrCreate : relancer le script ne crée pas de doublon.
  const [utilisateur] = await User.findOrCreate({
    where: { courriel: compte.courriel },
    defaults: { ...compte, motDePasse: await bcrypt.hash(MOT_DE_PASSE, 10) },
  })
  if (client) {
    const [fiche] = await Client.findOrCreate({ where: { userId: utilisateur.id }, defaults: client })
    clients[compte.courriel] = fiche
  }
  if (entreprise) {
    const [fiche] = await Entreprise.findOrCreate({ where: { userId: utilisateur.id }, defaults: entreprise })
    servicesCrees[compte.courriel] = {}
    for (const { categorie, ...service } of services) {
      const [cree] = await Service.findOrCreate({ where: { entrepriseId: fiche.id, nom: service.nom }, defaults: { ...service, categorieId: categories[categorie] } })
      servicesCrees[compte.courriel][service.nom] = cree
    }
    for (const { jours, heureDebut, heureFin } of horaires) {
      for (const jourSemaine of jours) {
        await Disponibilite.findOrCreate({ where: { entrepriseId: fiche.id, jourSemaine, heureDebut, heureFin } })
      }
    }
  }
}

/*
const favoris = {}
for (const nom of FAVORIS) {
  const [favoris] = await Favoris.findOrCreate({ where: { nom } })
  favoris[nom] = favoris.id
}
*/

// Les dates dépendent du jour du lancement : les rendez-vous sont créés seulement si la table est vide,
// sinon chaque relance en ajouterait de nouveaux.
if ((await RendezVous.count()) === 0) {
  for (const { client, entreprise, service, jour, heure, statut, avis } of rendezVous) {
    const choisi = servicesCrees[entreprise][service]
    const debut = dateDemo(jour, heure)
    // Comme POST /api/rendez-vous : fin = début + durée du service.
    const cree = await RendezVous.create({ clientId: clients[client].id, serviceId: choisi.id, debut, fin: new Date(debut.getTime() + choisi.duree * 60000), statut })
    if (avis) await Avis.create({ ...avis, rendezVousId: cree.id })
  }
}

console.log('Données de démonstration prêtes.')
await sequelize.close()
