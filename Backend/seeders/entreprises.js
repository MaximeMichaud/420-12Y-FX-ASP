// Les entreprises de démonstration ajoutées aux trois de seed.js : ent4@example.com à ent30@example.com.
// Ce fichier ne contient que des données. seed.js crée ces comptes comme les autres, avec le même mot de passe.
// Il en faut assez pour présenter la recherche, le rayon et la pagination : vingt entreprises sont à moins
// de 25 km de Québec, les autres sont de plus en plus loin.
// Les coordonnées viennent de Nominatim, vérifiées une fois : le script ne l’appelle pas.

// Jours numérotés comme dans l’API : 1 = lundi, …, 6 = samedi.
const SEMAINE = [1, 2, 3, 4, 5]
const HORAIRE_GARAGE = [{ jours: SEMAINE, heureDebut: '08:00', heureFin: '17:00' }]
const HORAIRE_GARAGE_SAMEDI = [
  { jours: SEMAINE, heureDebut: '08:00', heureFin: '17:00' },
  { jours: [6], heureDebut: '08:00', heureFin: '12:00' },
]
const HORAIRE_SALON = [
  { jours: [2, 3, 4, 5], heureDebut: '09:00', heureFin: '18:00' },
  { jours: [6], heureDebut: '09:00', heureFin: '15:00' },
]
const HORAIRE_ESTHETIQUE = [{ jours: SEMAINE, heureDebut: '10:00', heureFin: '18:00' }]

export default [
  {
    courriel: 'ent4@example.com',
    role: 'entreprise',
    entreprise: {
      nom: 'Barbier du Vieux-Lévis',
      adresse: '40, côte du Passage, Lévis (Québec) G6V 7R9',
      telephone: '4185550104',
      description: 'Coupes et barbes à deux pas du traversier.',
      latitude: 46.806669,
      longitude: -71.184435,
    },
    services: [
      { nom: 'Coupe homme', categorie: 'Coiffure', prix: 28, duree: 30 },
      { nom: 'Taille de barbe', categorie: 'Coiffure', prix: 18, duree: 15, delaiReservation: 60, delaiAnnulation: 60 },
    ],
    horaires: HORAIRE_SALON,
  },
  {
    courriel: 'ent5@example.com',
    role: 'entreprise',
    entreprise: {
      nom: 'Esthétique Sainte-Foy',
      adresse: '2360, chemin Sainte-Foy, Québec (Québec) G1V 1T1',
      telephone: '4185550105',
      description: 'Soins du visage, des mains et des pieds.',
      latitude: 46.785938,
      longitude: -71.282014,
    },
    services: [
      { nom: 'Soin du visage', categorie: 'Soins esthétiques', prix: 85, duree: 60 },
      { nom: 'Manucure', categorie: 'Soins esthétiques', prix: 40 },
      { nom: 'Pédicure', categorie: 'Soins esthétiques', prix: 55, duree: 60 },
    ],
    horaires: HORAIRE_ESTHETIQUE,
  },
  {
    courriel: 'ent6@example.com',
    role: 'entreprise',
    entreprise: {
      nom: 'Pneus Beauport',
      adresse: '3333, rue du Carrefour, Québec (Québec) G1C 5R9',
      telephone: '4185550106',
      description: 'Pose, réparation et entreposage de pneus.',
      latitude: 46.860534,
      longitude: -71.217704,
    },
    services: [
      { nom: 'Pose de pneus d’hiver', categorie: 'Pneus', prix: 79.95, duree: 60, delaiReservation: 1440, delaiAnnulation: 1440 },
      { nom: 'Réparation de crevaison', categorie: 'Pneus', prix: 29.95, duree: 30, delaiReservation: 60, delaiAnnulation: 60 },
    ],
    horaires: HORAIRE_GARAGE_SAMEDI,
  },
  {
    courriel: 'ent7@example.com',
    role: 'entreprise',
    entreprise: {
      nom: 'Mécanique Charlesbourg',
      adresse: '8500, boulevard Henri-Bourassa, Québec (Québec) G1G 5X1',
      telephone: '4185550107',
      description: 'Entretien, freins et pneus pour toutes les marques.',
      latitude: 46.866504,
      longitude: -71.269813,
    },
    services: [
      { nom: 'Changement d’huile', categorie: 'Mécanique', prix: 64.95, duree: 30 },
      { nom: 'Inspection des freins', categorie: 'Mécanique', prix: 49.95 },
      { nom: 'Permutation des pneus', categorie: 'Pneus', prix: 34.99, duree: 30 },
    ],
    horaires: HORAIRE_GARAGE,
  },
  {
    courriel: 'ent8@example.com',
    role: 'entreprise',
    entreprise: {
      nom: 'Coiffure Notre-Dame',
      adresse: '1575, rue Notre-Dame, L’Ancienne-Lorette (Québec) G2E 3B8',
      telephone: '4185550108',
      description: 'Salon de quartier pour les adultes et les enfants.',
      latitude: 46.799158,
      longitude: -71.359319,
    },
    services: [
      { nom: 'Coupe femme', categorie: 'Coiffure', prix: 48, duree: 60 },
      { nom: 'Coupe enfant', categorie: 'Coiffure', prix: 20, duree: 30 },
    ],
    horaires: HORAIRE_SALON,
  },
  {
    courriel: 'ent9@example.com',
    role: 'entreprise',
    entreprise: {
      nom: 'Garage des Récollets',
      adresse: '4520, boulevard des Récollets, Trois-Rivières (Québec) G9A 5V2',
      telephone: '8195550109',
      description: 'Mécanique générale et pneus à Trois-Rivières.',
      latitude: 46.325397,
      longitude: -72.567637,
    },
    services: [
      { nom: 'Changement d’huile', categorie: 'Mécanique', prix: 54.95, duree: 30 },
      { nom: 'Pose de pneus d’hiver', categorie: 'Pneus', prix: 74.95, duree: 60, delaiReservation: 1440, delaiAnnulation: 1440 },
    ],
    horaires: HORAIRE_GARAGE,
  },
  {
    courriel: 'ent10@example.com',
    role: 'entreprise',
    entreprise: {
      nom: 'Salon Wellington',
      adresse: '150, rue Wellington Nord, Sherbrooke (Québec) J1H 1C7',
      telephone: '8195550110',
      description: 'Coiffure et soins au centre-ville de Sherbrooke.',
      latitude: 45.403884,
      longitude: -71.891544,
    },
    services: [
      { nom: 'Coupe femme', categorie: 'Coiffure', prix: 52, duree: 60 },
      { nom: 'Coloration', categorie: 'Coiffure', prix: 110, duree: 120, delaiReservation: 2880, delaiAnnulation: 1440 },
      { nom: 'Soin du visage', categorie: 'Soins esthétiques', prix: 75, duree: 60 },
    ],
    horaires: HORAIRE_SALON,
  },
  {
    courriel: 'ent11@example.com',
    role: 'entreprise',
    entreprise: {
      nom: 'Esthétique Mont-Royal',
      adresse: '1000, avenue du Mont-Royal Est, Montréal (Québec) H2J 1X6',
      telephone: '5145550111',
      description: 'Manucure et épilation sur le Plateau-Mont-Royal.',
      latitude: 45.527418,
      longitude: -73.579351,
    },
    services: [
      { nom: 'Manucure', categorie: 'Soins esthétiques', prix: 45 },
      { nom: 'Épilation des sourcils', categorie: 'Soins esthétiques', prix: 22, duree: 15 },
    ],
    horaires: HORAIRE_ESTHETIQUE,
  },
  {
    courriel: 'ent12@example.com',
    role: 'entreprise',
    entreprise: {
      nom: 'Pneus Longueuil',
      adresse: '825, rue Saint-Laurent Ouest, Longueuil (Québec) J4K 2V1',
      telephone: '4505550112',
      description: 'Pneus et entretien rapide sur la Rive-Sud.',
      latitude: 45.528903,
      longitude: -73.513254,
    },
    services: [
      { nom: 'Permutation des pneus', categorie: 'Pneus', prix: 36.99, duree: 30 },
      { nom: 'Changement d’huile', categorie: 'Mécanique', prix: 62.95, duree: 30 },
    ],
    horaires: HORAIRE_GARAGE,
  },
  {
    courriel: 'ent13@example.com',
    role: 'entreprise',
    entreprise: {
      nom: 'Salon Cartier',
      adresse: '1191, avenue Cartier, Québec (Québec) G1R 2S6',
      telephone: '4185550113',
      description: 'Coupes et colorations dans le quartier Montcalm.',
      latitude: 46.802897,
      longitude: -71.224291,
    },
    services: [
      { nom: 'Coupe femme', categorie: 'Coiffure', prix: 58, duree: 60 },
      { nom: 'Coupe homme', categorie: 'Coiffure', prix: 30, duree: 30 },
      { nom: 'Coloration', categorie: 'Coiffure', prix: 105, duree: 120, delaiReservation: 2880, delaiAnnulation: 1440 },
    ],
    horaires: HORAIRE_SALON,
  },
  {
    courriel: 'ent14@example.com',
    role: 'entreprise',
    entreprise: {
      nom: 'Barbier Saint-Jean',
      adresse: '1100, rue Saint-Jean, Québec (Québec) G1R 4G5',
      telephone: '4185550114',
      description: 'Barbier traditionnel dans le Vieux-Québec.',
      latitude: 46.813868,
      longitude: -71.210994,
    },
    services: [
      { nom: 'Coupe homme', categorie: 'Coiffure', prix: 32, duree: 30 },
      { nom: 'Taille de barbe', categorie: 'Coiffure', prix: 20, duree: 15, delaiReservation: 60, delaiAnnulation: 60 },
    ],
    horaires: HORAIRE_SALON,
  },
  {
    courriel: 'ent15@example.com',
    role: 'entreprise',
    entreprise: {
      nom: 'Esthétique Laurier',
      adresse: '2700, boulevard Laurier, Québec (Québec) G1V 4G2',
      telephone: '4185550115',
      description: 'Soins du visage et manucure sur le boulevard Laurier.',
      latitude: 46.770594,
      longitude: -71.284790,
    },
    services: [
      { nom: 'Soin du visage', categorie: 'Soins esthétiques', prix: 90, duree: 60 },
      { nom: 'Manucure', categorie: 'Soins esthétiques', prix: 42 },
      { nom: 'Épilation des sourcils', categorie: 'Soins esthétiques', prix: 20, duree: 15 },
    ],
    horaires: HORAIRE_ESTHETIQUE,
  },
  {
    courriel: 'ent16@example.com',
    role: 'entreprise',
    entreprise: {
      nom: 'Coiffure de l’Église',
      adresse: '1065, route de l’Église, Québec (Québec) G1V 3V9',
      telephone: '4185550116',
      description: 'Coiffure pour toute la famille à Sainte-Foy.',
      latitude: 46.771461,
      longitude: -71.294459,
    },
    services: [
      { nom: 'Coupe femme', categorie: 'Coiffure', prix: 50, duree: 60 },
      { nom: 'Coupe enfant', categorie: 'Coiffure', prix: 22, duree: 30 },
    ],
    horaires: HORAIRE_SALON,
  },
  {
    courriel: 'ent17@example.com',
    role: 'entreprise',
    entreprise: {
      nom: 'Garage des Galeries',
      adresse: '5401, boulevard des Galeries, Québec (Québec) G2K 1N4',
      telephone: '4185550117',
      description: 'Entretien automobile dans le secteur Lebourgneuf.',
      latitude: 46.829910,
      longitude: -71.301250,
    },
    services: [
      { nom: 'Changement d’huile', categorie: 'Mécanique', prix: 67.95, duree: 30 },
      { nom: 'Alignement des roues', categorie: 'Mécanique', prix: 99.95, duree: 60 },
      { nom: 'Inspection des freins', categorie: 'Mécanique', prix: 44.95 },
    ],
    horaires: HORAIRE_GARAGE,
  },
  {
    courriel: 'ent18@example.com',
    role: 'entreprise',
    entreprise: {
      nom: 'Pneus Sainte-Anne',
      adresse: '2485, boulevard Sainte-Anne, Québec (Québec) G1J 1Y4',
      telephone: '4185550118',
      description: 'Pose et réparation de pneus sur le boulevard Sainte-Anne.',
      latitude: 46.844629,
      longitude: -71.217660,
    },
    services: [
      { nom: 'Pose de pneus d’hiver', categorie: 'Pneus', prix: 84.95, duree: 60, delaiReservation: 1440, delaiAnnulation: 1440 },
      { nom: 'Permutation des pneus', categorie: 'Pneus', prix: 32.99, duree: 30 },
      { nom: 'Réparation de crevaison', categorie: 'Pneus', prix: 27.95, duree: 30, delaiReservation: 60, delaiAnnulation: 60 },
    ],
    horaires: HORAIRE_GARAGE_SAMEDI,
  },
  {
    courriel: 'ent19@example.com',
    role: 'entreprise',
    entreprise: {
      nom: 'Mécanique Hamel',
      adresse: '550, boulevard Wilfrid-Hamel, Québec (Québec) G1M 2W7',
      telephone: '4185550119',
      description: 'Mécanique générale dans le secteur Vanier.',
      latitude: 46.820422,
      longitude: -71.248945,
    },
    services: [
      { nom: 'Changement d’huile', categorie: 'Mécanique', prix: 61.95, duree: 30 },
      { nom: 'Inspection des freins', categorie: 'Mécanique', prix: 54.95 },
    ],
    horaires: HORAIRE_GARAGE,
  },
  {
    courriel: 'ent20@example.com',
    role: 'entreprise',
    entreprise: {
      nom: 'Garage Les Saules',
      adresse: '3055, boulevard Wilfrid-Hamel, Québec (Québec) G1P 4B7',
      telephone: '4185550120',
      description: 'Mécanique et pneus dans le secteur Les Saules.',
      latitude: 46.806201,
      longitude: -71.305255,
    },
    services: [
      { nom: 'Changement d’huile', categorie: 'Mécanique', prix: 66.95, duree: 30 },
      { nom: 'Permutation des pneus', categorie: 'Pneus', prix: 37.99, duree: 30 },
      { nom: 'Alignement des roues', categorie: 'Mécanique', prix: 94.95, duree: 60 },
    ],
    horaires: HORAIRE_GARAGE_SAMEDI,
  },
  {
    courriel: 'ent21@example.com',
    role: 'entreprise',
    entreprise: {
      nom: 'Esthétique de l’Ormière',
      adresse: '9550, boulevard de l’Ormière, Québec (Québec) G2B 3J9',
      telephone: '4185550121',
      description: 'Soins des mains et des pieds à Neufchâtel.',
      latitude: 46.837861,
      longitude: -71.358580,
    },
    services: [
      { nom: 'Manucure', categorie: 'Soins esthétiques', prix: 38 },
      { nom: 'Pédicure', categorie: 'Soins esthétiques', prix: 52, duree: 60 },
    ],
    horaires: HORAIRE_ESTHETIQUE,
  },
  {
    courriel: 'ent22@example.com',
    role: 'entreprise',
    entreprise: {
      nom: 'Salon Loretteville',
      adresse: '333, rue Racine, Québec (Québec) G2B 1E7',
      telephone: '4185550122',
      description: 'Coupes et colorations à Loretteville.',
      latitude: 46.850709,
      longitude: -71.360740,
    },
    services: [
      { nom: 'Coupe femme', categorie: 'Coiffure', prix: 46, duree: 60 },
      { nom: 'Coupe homme', categorie: 'Coiffure', prix: 26, duree: 30 },
      { nom: 'Coloration', categorie: 'Coiffure', prix: 89, duree: 120, delaiReservation: 2880, delaiAnnulation: 1440 },
    ],
    horaires: HORAIRE_SALON,
  },
  {
    courriel: 'ent23@example.com',
    role: 'entreprise',
    entreprise: {
      nom: 'Garage Desjardins',
      adresse: '1200, boulevard Alphonse-Desjardins, Lévis (Québec) G6V 7Z6',
      telephone: '4185550123',
      description: 'Entretien et pneus au cœur de Lévis.',
      latitude: 46.795991,
      longitude: -71.172503,
    },
    services: [
      { nom: 'Changement d’huile', categorie: 'Mécanique', prix: 63.95, duree: 30 },
      { nom: 'Pose de pneus d’hiver', categorie: 'Pneus', prix: 77.95, duree: 60, delaiReservation: 1440, delaiAnnulation: 1440 },
    ],
    horaires: HORAIRE_GARAGE,
  },
  {
    courriel: 'ent24@example.com',
    role: 'entreprise',
    entreprise: {
      nom: 'Coiffure Saint-Romuald',
      adresse: '700, rue de la Concorde, Lévis (Québec) G6W 8A8',
      telephone: '4185550124',
      description: 'Salon de coiffure du secteur Saint-Romuald.',
      latitude: 46.728809,
      longitude: -71.276599,
    },
    services: [
      { nom: 'Coupe femme', categorie: 'Coiffure', prix: 49, duree: 60 },
      { nom: 'Coupe enfant', categorie: 'Coiffure', prix: 18, duree: 30 },
      { nom: 'Taille de barbe', categorie: 'Coiffure', prix: 16, duree: 15, delaiReservation: 60, delaiAnnulation: 60 },
    ],
    horaires: HORAIRE_SALON,
  },
  {
    courriel: 'ent25@example.com',
    role: 'entreprise',
    entreprise: {
      nom: 'Mécanique Saint-Augustin',
      adresse: '200, route 138, Saint-Augustin-de-Desmaures (Québec) G3A 0G1',
      telephone: '4185550125',
      description: 'Entretien et freins sur la route 138.',
      latitude: 46.749318,
      longitude: -71.437977,
    },
    services: [
      { nom: 'Changement d’huile', categorie: 'Mécanique', prix: 58.95, duree: 30 },
      { nom: 'Inspection des freins', categorie: 'Mécanique', prix: 47.95 },
    ],
    horaires: HORAIRE_GARAGE,
  },
  {
    courriel: 'ent26@example.com',
    role: 'entreprise',
    entreprise: {
      nom: 'Garage Lacroix',
      adresse: '8585, boulevard Lacroix, Saint-Georges (Québec) G5Y 5L6',
      telephone: '4185550126',
      description: 'Mécanique générale en Beauce.',
      latitude: 46.132959,
      longitude: -70.698194,
    },
    services: [
      { nom: 'Changement d’huile', categorie: 'Mécanique', prix: 52.95, duree: 30 },
      { nom: 'Alignement des roues', categorie: 'Mécanique', prix: 89.95, duree: 60 },
    ],
    horaires: HORAIRE_GARAGE,
  },
  {
    courriel: 'ent27@example.com',
    role: 'entreprise',
    entreprise: {
      nom: 'Salon Jutras',
      adresse: '1111, boulevard Jutras Est, Victoriaville (Québec) G6S 1C1',
      telephone: '8195550127',
      description: 'Coiffure et colorations à Victoriaville.',
      latitude: 46.060681,
      longitude: -71.927632,
    },
    services: [
      { nom: 'Coupe femme', categorie: 'Coiffure', prix: 45, duree: 60 },
      { nom: 'Coloration', categorie: 'Coiffure', prix: 85, duree: 120, delaiReservation: 2880, delaiAnnulation: 1440 },
    ],
    horaires: HORAIRE_SALON,
  },
  {
    courriel: 'ent28@example.com',
    role: 'entreprise',
    entreprise: {
      nom: 'Pneus Drummond',
      adresse: '230, boulevard Saint-Joseph, Drummondville (Québec) J2C 8P7',
      telephone: '8195550128',
      description: 'Pose et permutation de pneus à Drummondville.',
      latitude: 45.897184,
      longitude: -72.520849,
    },
    services: [
      { nom: 'Pose de pneus d’hiver', categorie: 'Pneus', prix: 72.95, duree: 60, delaiReservation: 1440, delaiAnnulation: 1440 },
      { nom: 'Permutation des pneus', categorie: 'Pneus', prix: 31.99, duree: 30 },
    ],
    horaires: HORAIRE_GARAGE_SAMEDI,
  },
  {
    courriel: 'ent29@example.com',
    role: 'entreprise',
    entreprise: {
      nom: 'Esthétique du Fleuve',
      adresse: '298, boulevard Armand-Thériault, Rivière-du-Loup (Québec) G5R 4C2',
      telephone: '4185550129',
      description: 'Soins esthétiques à Rivière-du-Loup.',
      latitude: 47.826910,
      longitude: -69.549453,
    },
    services: [
      { nom: 'Soin du visage', categorie: 'Soins esthétiques', prix: 70, duree: 60 },
      { nom: 'Manucure', categorie: 'Soins esthétiques', prix: 36 },
    ],
    horaires: HORAIRE_ESTHETIQUE,
  },
  {
    courriel: 'ent30@example.com',
    role: 'entreprise',
    entreprise: {
      nom: 'Garage Le Corbusier',
      adresse: '1600, boulevard Le Corbusier, Laval (Québec) H7S 1Y9',
      telephone: '4505550130',
      description: 'Entretien rapide à Laval.',
      latitude: 45.559827,
      longitude: -73.730570,
    },
    services: [
      { nom: 'Changement d’huile', categorie: 'Mécanique', prix: 65.95, duree: 30 },
      { nom: 'Inspection des freins', categorie: 'Mécanique', prix: 52.95 },
      { nom: 'Permutation des pneus', categorie: 'Pneus', prix: 35.99, duree: 30 },
    ],
    horaires: HORAIRE_GARAGE,
  },
]
