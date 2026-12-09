import { ref } from 'vue'
import { defineStore } from 'pinia'
import api from '@/services/api'

export const useRendezVousStore = defineStore('rendezVous', () => {
  const miens = ref([])

  // Le serveur calcule la fin et met le rendez-vous en attente de confirmation.
  async function reserver(serviceId, debut) {
    const { data } = await api.post('/rendez-vous', { serviceId, debut })
    return data
  }

  // Les rendez-vous du client connecté : periode vaut « avenir » ou « passe ».
  async function chargerMiens(periode) {
    const { data } = await api.get('/rendez-vous/miens', { params: { periode } })
    miens.value = data
  }

  // Le client ou l’entreprise annule ; seule l’entreprise confirme. L’API vérifie qui a le droit.
  async function annuler(id) {
    await api.patch(`/rendez-vous/${id}/annuler`)
  }

  async function confirmer(id) {
    await api.patch(`/rendez-vous/${id}/confirmer`)
  }

  return { miens, reserver, chargerMiens, annuler, confirmer }
})
