import axios from 'axios'
import { useAuthStore } from '@/stores/auth'

const api = axios.create({ baseURL: '/api', timeout: 10000 })

// Registered once the app has its Pinia instance and router.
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
      // A 401 on a protected route means the session is over (expired token or deactivated account).
      if (erreur.response?.status === 401 && auth.token) {
        auth.deconnecter()
        router.push({ name: 'connexion', query: { message: 'session-expiree' } })
      }
      return Promise.reject(erreur)
    },
  )
}

export default api
