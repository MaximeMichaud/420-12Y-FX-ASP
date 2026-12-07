import axios from 'axios'
import { useAuthStore } from '@/stores/auth'

const api = axios.create({ baseURL: '/api' })
// Installé au démarrage, quand Pinia et le routeur sont prêts.
// Si on est connecté, chaque requête envoie le jeton dans l’en-tête Authorization : l’API sait ainsi qui fait la demande.
export function installerIntercepteurs(router) {
  api.interceptors.request.use((config) => {
    const auth = useAuthStore()
    if (auth.token) config.headers.Authorization = `Bearer ${auth.token}`
    return config
  })

  api.interceptors.response.use(
    (reponse) => reponse,
    (erreur) => {
      const auth = useAuthStore()
      // Un 401 avec un jeton veut dire que la session est finie (jeton expiré ou invalide, ou compte désactivé).
      if (erreur.response?.status === 401 && auth.token) {
        auth.deconnecter()
        router.push({ name: 'connexion', query: { message: 'session-expiree' } })
      }
      return Promise.reject(erreur)
    },
  )
}

export default api
