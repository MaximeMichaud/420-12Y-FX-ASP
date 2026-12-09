export const ROLES = { client: 'Client', entreprise: 'Entreprise', admin: 'Administrateur' }

// Nom affiché pour un compte : la personne pour un client, l’entreprise pour une entreprise, sinon le courriel (admin).
export function nomDuCompte(courriel, client, entreprise) {
  if (client) return `${client.prenom} ${client.nom}`
  if (entreprise) return entreprise.nom
  return courriel
}

// Les statuts d’un rendez-vous, et la couleur Bootstrap de leur badge (classe text-bg-…).
export const STATUTS = { en_attente: 'En attente', confirme: 'Confirmé', annule: 'Annulé', termine: 'Terminé' }
export const COULEURS_STATUT = { en_attente: 'warning', confirme: 'success', annule: 'secondary', termine: 'primary' }
