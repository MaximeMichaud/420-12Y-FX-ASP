import { User } from '../models/index.js'
import HttpError from './HttpError.js'
import {
  objet, estVide, champsManquants, exigerChamps, rejeterInvalides,
  erreurTexte, erreurCourriel, erreurMotDePasse, erreurTelephone, normaliserCourriel,
} from './validation.js'

const CHAMPS_ENTREPRISE = ['nom', 'adresse', 'telephone']

// Validates the editable fields of an account. Missing fields (400) are reported before invalid ones (422).
export function validerCompte(corps, { avecEntreprise = false, avecMotDePasse = false } = {}) {
  const source = objet(corps)
  const entreprise = objet(source.entreprise)

  exigerChamps({
    ...champsManquants(source, ['prenom', 'nom', 'courriel', ...(avecMotDePasse ? ['motDePasse'] : [])]),
    ...(avecEntreprise && champsManquants(entreprise, CHAMPS_ENTREPRISE, 'entreprise.')),
  })

  rejeterInvalides({
    prenom: erreurTexte(source.prenom, 100),
    nom: erreurTexte(source.nom, 100),
    courriel: erreurCourriel(source.courriel),
    ...(avecMotDePasse && { motDePasse: erreurMotDePasse(source.motDePasse) }),
    ...(avecEntreprise && {
      'entreprise.nom': erreurTexte(entreprise.nom, 150),
      'entreprise.adresse': erreurTexte(entreprise.adresse, 255),
      'entreprise.telephone': erreurTelephone(entreprise.telephone),
      'entreprise.description': estVide(entreprise.description) ? null : erreurTexte(entreprise.description, 1000),
    }),
  })

  return {
    utilisateur: { prenom: source.prenom.trim(), nom: source.nom.trim(), courriel: normaliserCourriel(source.courriel) },
    entreprise: avecEntreprise
      ? {
          nom: entreprise.nom.trim(),
          adresse: entreprise.adresse.trim(),
          telephone: entreprise.telephone.replace(/\D/g, ''),
          description: estVide(entreprise.description) ? null : entreprise.description.trim(),
        }
      : null,
    motDePasse: avecMotDePasse ? source.motDePasse : undefined,
  }
}

export async function verifierCourrielLibre(courriel, idExclu, transaction) {
  const existant = await User.findOne({ where: { courriel }, transaction })
  if (existant && existant.id !== idExclu) {
    throw new HttpError(409, 'Cette adresse courriel est déjà utilisée.', { courriel: 'Cette adresse courriel est déjà utilisée.' })
  }
}
