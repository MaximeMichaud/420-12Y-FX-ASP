import { sequelize, User, Client, Entreprise } from '../models/index.js'
import HttpError from './HttpError.js'
import { geocoder } from './geocodage.js'
import {
  estVide, champsManquants, exigerChamps, rejeterInvalides,
  erreurTexte, erreurCourriel, erreurMinutes, erreurMotDePasse, erreurTelephone, erreurSiteWeb, normaliserCourriel,
} from './validation.js'

const CHAMPS_CLIENT = ['prenom', 'nom']
const CHAMPS_ENTREPRISE = ['nom', 'adresse', 'telephone']
// Délais en minutes, d’au plus 30 jours : la plus longue période de créneaux affichée.
const DELAIS = ['delaiReservation', 'delaiAnnulation']

// Valide les champs modifiables d’un compte selon son rôle : la fiche client ou entreprise, l’admin n’en a pas.
// Les champs manquants (400) passent avant les valeurs invalides (422).
export function validerCompte(corps, { role, avecMotDePasse = false }) {
  const source = corps ?? {}
  const client = source.client ?? {}
  const entreprise = source.entreprise ?? {}

  const obligatoires = ['courriel']
  if (avecMotDePasse) obligatoires.push('motDePasse')
  let manquants = champsManquants(source, obligatoires)
  if (role === 'client') manquants = { ...manquants, ...champsManquants(client, CHAMPS_CLIENT, 'client.') }
  if (role === 'entreprise') manquants = { ...manquants, ...champsManquants(entreprise, CHAMPS_ENTREPRISE, 'entreprise.') }
  exigerChamps(manquants)

  const erreurs = { courriel: erreurCourriel(source.courriel) }
  if (avecMotDePasse) erreurs.motDePasse = erreurMotDePasse(source.motDePasse)
  if (role === 'client') {
    erreurs['client.prenom'] = erreurTexte(client.prenom, 100)
    erreurs['client.nom'] = erreurTexte(client.nom, 100)
    if (!estVide(client.telephone)) erreurs['client.telephone'] = erreurTelephone(client.telephone)
    if (!estVide(client.adresse)) erreurs['client.adresse'] = erreurTexte(client.adresse, 255)
  }
  if (role === 'entreprise') {
    erreurs['entreprise.nom'] = erreurTexte(entreprise.nom, 150)
    erreurs['entreprise.adresse'] = erreurTexte(entreprise.adresse, 255)
    erreurs['entreprise.telephone'] = erreurTelephone(entreprise.telephone)
    if (!estVide(entreprise.description)) erreurs['entreprise.description'] = erreurTexte(entreprise.description, 1000)
    if (!estVide(entreprise.siteWeb)) erreurs['entreprise.siteWeb'] = erreurSiteWeb(entreprise.siteWeb)
    for (const delai of DELAIS) erreurs[`entreprise.${delai}`] = erreurMinutes(entreprise[delai], 0, 43200)
  }
  rejeterInvalides(erreurs)

  const donnees = {
    utilisateur: { courriel: normaliserCourriel(source.courriel) },
    client: null,
    entreprise: null,
    motDePasse: source.motDePasse,
  }
  if (role === 'client') {
    donnees.client = {
      prenom: client.prenom.trim(),
      nom: client.nom.trim(),
      // Le téléphone et l’adresse du client sont facultatifs : un champ vide est enregistré comme null.
      telephone: estVide(client.telephone) ? null : client.telephone.replace(/\D/g, ''),
      adresse: estVide(client.adresse) ? null : client.adresse.trim(),
    }
  }
  if (role === 'entreprise') {
    donnees.entreprise = {
      nom: entreprise.nom.trim(),
      adresse: entreprise.adresse.trim(),
      // Le téléphone est enregistré en 10 chiffres, sans espaces ni tirets.
      telephone: entreprise.telephone.replace(/\D/g, ''),
      description: estVide(entreprise.description) ? null : entreprise.description.trim(),
      siteWeb: estVide(entreprise.siteWeb) ? null : entreprise.siteWeb.trim(),
    }
    // Un délai absent garde sa valeur : 4 h pour réserver et 2 h pour annuler à l’inscription.
    for (const delai of DELAIS) if (entreprise[delai] !== undefined) donnees.entreprise[delai] = entreprise[delai]
  }
  return donnees
}

export async function verifierCourrielLibre(courriel, idExclu) {
  const existant = await User.findOne({ where: { courriel } })
  if (existant && existant.id !== idExclu) {
    throw new HttpError(409, 'Cette adresse courriel est déjà utilisée.', { courriel: 'Cette adresse courriel est déjà utilisée.' })
  }
}

// L’entreprise vient toujours du jeton, jamais du corps de la requête.
export const entrepriseConnectee = (req) => Entreprise.findOne({ where: { userId: req.utilisateur.id } })
export const clientConnecte = (req) => Client.findOne({ where: { userId: req.utilisateur.id } })

export async function chargerCompte(id) {
  const utilisateur = await User.findByPk(id)
  if (!utilisateur) throw new HttpError(404, 'Utilisateur introuvable.')
  const client = await Client.findOne({ where: { userId: id } })
  const entreprise = await Entreprise.findOne({ where: { userId: id } })
  return { utilisateur, client, entreprise }
}

// Seuls les champs prévus sont écrits : role, actif et motDePasse sont ignorés s’ils sont envoyés.
export async function mettreAJourCompte(utilisateur, corps) {
  const donnees = validerCompte(corps, { role: utilisateur.role })
  await verifierCourrielLibre(donnees.utilisateur.courriel, utilisateur.id)
  // Nominatim n’est appelé que si l’adresse a changé.
  const { client, entreprise } = await chargerCompte(utilisateur.id)
  if (donnees.client && donnees.client.adresse !== client.adresse) {
    Object.assign(donnees.client, await geocoder(donnees.client.adresse, 'client.adresse'))
  }
  if (donnees.entreprise && donnees.entreprise.adresse !== entreprise.adresse) {
    Object.assign(donnees.entreprise, await geocoder(donnees.entreprise.adresse, 'entreprise.adresse'))
  }
  await sequelize.transaction(async (transaction) => {
    await utilisateur.update(donnees.utilisateur, { transaction })
    if (donnees.client) {
      await Client.update(donnees.client, { where: { userId: utilisateur.id }, transaction })
    }
    if (donnees.entreprise) {
      await Entreprise.update(donnees.entreprise, { where: { userId: utilisateur.id }, transaction })
    }
  })
  return chargerCompte(utilisateur.id)
}

// Il doit toujours rester au moins un administrateur actif.
export async function verifierPasDernierAdmin(utilisateur) {
  if (utilisateur.role !== 'admin' || !utilisateur.actif) return
  const adminsActifs = await User.count({ where: { role: 'admin', actif: true } })
  if (adminsActifs <= 1) throw new HttpError(409, 'Le dernier administrateur actif ne peut pas être désactivé.')
}
