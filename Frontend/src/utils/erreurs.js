// Transforme une erreur axios en message et en erreurs par champ envoyées par l’API.
export function lireErreur(erreur) {
  const donnees = erreur?.response?.data
  if (!erreur?.response) return { message: 'Le serveur ne répond pas. Vérifiez votre connexion.', erreurs: {} }
  return { message: donnees?.message || 'Une erreur est survenue. Réessayez plus tard.', erreurs: donnees?.erreurs || {} }
}
