import axios from 'axios'
import { useAuthStore } from '@/stores/auth'

const api = axios.create({ baseURL: '/api' })

// Installé au démarrage, une fois Pinia et le routeur prêts.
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
      // Un 401 avec un jeton veut dire que la session est finie (jeton expiré ou compte désactivé).
      if (erreur.response?.status === 401 && auth.token) {
        auth.deconnecter()
        router.push({ name: 'connexion', query: { message: 'session-expiree' } })
      }
      return Promise.reject(erreur)
    },
  )
}

export default api
