export const ROLES = { client: 'Client', entreprise: 'Entreprise', admin: 'Administrateur' }

// Nom affiché pour un compte : la personne pour un client, l’entreprise pour une entreprise, sinon le courriel (admin).
export function nomDuCompte(courriel, client, entreprise) {
  if (client) return `${client.prenom} ${client.nom}`
  if (entreprise) return entreprise.nom
  return courriel
}
