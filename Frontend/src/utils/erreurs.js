// Transforme une erreur axios en message et en erreurs par champ envoyées par l’API.
export function lireErreur(erreur, messageParDefaut = 'Une erreur est survenue. Réessayez plus tard.') {
  const donnees = erreur?.response?.data
  if (!erreur?.response) return { message: 'Le serveur ne répond pas. Vérifiez votre connexion.', erreurs: {} }
  return { message: donnees?.message || messageParDefaut, erreurs: donnees?.erreurs || {} }
}
