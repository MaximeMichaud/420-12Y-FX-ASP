import { defineStore } from 'pinia'
import api from '@/services/api'

export const useRendezVousStore = defineStore('rendezVous', () => {
  // Le serveur calcule la fin et met le rendez-vous en attente de confirmation.
  async function reserver(serviceId, debut) {
    const { data } = await api.post('/rendez-vous', { serviceId, debut })
    return data
  }

  return { reserver }
})
