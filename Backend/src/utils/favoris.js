import { Favoris, User } from '../models/index.js'

export const COMPTE_ACTIF = { model: User, as: 'utilisateur', attributes: [], where: { actif: true } }

export function favorisDuClient(clientId) {
  return { model: Favoris, as: 'favoris', attributes: [], where: { clientId } }
}

// Actualisation automatique ?

// Validation frontend pour l'ajout de Favoris

// Non nécessaire finalement