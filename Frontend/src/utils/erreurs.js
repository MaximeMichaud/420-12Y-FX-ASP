// Turns an axios error into a message and a map of field errors sent by the API.
export function lireErreur(erreur, messageParDefaut = 'Une erreur est survenue. Réessayez plus tard.') {
  const donnees = erreur?.response?.data
  if (!erreur?.response) return { message: 'Le serveur ne répond pas. Vérifiez votre connexion.', erreurs: {} }
  return { message: donnees?.message || messageParDefaut, erreurs: donnees?.erreurs || {} }
}
