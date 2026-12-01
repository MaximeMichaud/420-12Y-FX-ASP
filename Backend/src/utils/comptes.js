import { sequelize, User, Entreprise } from '../models/index.js'
import HttpError from './HttpError.js'
import {
  estVide, champsManquants, exigerChamps, rejeterInvalides,
  erreurTexte, erreurCourriel, erreurMotDePasse, erreurTelephone, normaliserCourriel,
} from './validation.js'

const CHAMPS_ENTREPRISE = ['nom', 'adresse', 'telephone']

// Valide les champs modifiables d’un compte. Les champs manquants (400) passent avant les valeurs invalides (422).
export function validerCompte(corps, { avecEntreprise = false, avecMotDePasse = false } = {}) {
  const source = corps ?? {}
  const entreprise = source.entreprise ?? {}

  const obligatoires = ['prenom', 'nom', 'courriel']
  if (avecMotDePasse) obligatoires.push('motDePasse')
  let manquants = champsManquants(source, obligatoires)
  if (avecEntreprise) manquants = { ...manquants, ...champsManquants(entreprise, CHAMPS_ENTREPRISE, 'entreprise.') }
  exigerChamps(manquants)

  const erreurs = {
    prenom: erreurTexte(source.prenom, 100),
    nom: erreurTexte(source.nom, 100),
    courriel: erreurCourriel(source.courriel),
  }
  if (avecMotDePasse) erreurs.motDePasse = erreurMotDePasse(source.motDePasse)
  if (avecEntreprise) {
    erreurs['entreprise.nom'] = erreurTexte(entreprise.nom, 150)
    erreurs['entreprise.adresse'] = erreurTexte(entreprise.adresse, 255)
    erreurs['entreprise.telephone'] = erreurTelephone(entreprise.telephone)
    if (!estVide(entreprise.description)) erreurs['entreprise.description'] = erreurTexte(entreprise.description, 1000)
  }
  rejeterInvalides(erreurs)

  const donnees = {
    utilisateur: { prenom: source.prenom.trim(), nom: source.nom.trim(), courriel: normaliserCourriel(source.courriel) },
    entreprise: null,
    motDePasse: source.motDePasse,
  }
  if (avecEntreprise) {
    donnees.entreprise = {
      nom: entreprise.nom.trim(),
      adresse: entreprise.adresse.trim(),
      // Le téléphone est enregistré en 10 chiffres, sans espaces ni tirets.
      telephone: entreprise.telephone.replace(/\D/g, ''),
      description: estVide(entreprise.description) ? null : entreprise.description.trim(),
    }
  }
  return donnees
}

export async function verifierCourrielLibre(courriel, idExclu) {
  const existant = await User.findOne({ where: { courriel } })
  if (existant && existant.id !== idExclu) {
    throw new HttpError(409, 'Cette adresse courriel est déjà utilisée.', { courriel: 'Cette adresse courriel est déjà utilisée.' })
  }
}

export async function chargerCompte(id) {
  const utilisateur = await User.findByPk(id)
  if (!utilisateur) throw new HttpError(404, 'Utilisateur introuvable.')
  const entreprise = await Entreprise.findOne({ where: { userId: id } })
  return { utilisateur, entreprise }
}

// Seuls les champs prévus sont écrits : role, actif et motDePasse sont ignorés s’ils sont envoyés.
export async function mettreAJourCompte(utilisateur, corps) {
  const avecEntreprise = utilisateur.role === 'entreprise'
  const donnees = validerCompte(corps, { avecEntreprise })
  await verifierCourrielLibre(donnees.utilisateur.courriel, utilisateur.id)
  await sequelize.transaction(async (transaction) => {
    await utilisateur.update(donnees.utilisateur, { transaction })
    if (avecEntreprise) {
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
