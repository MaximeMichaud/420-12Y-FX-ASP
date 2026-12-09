import { ref } from 'vue'
import { defineStore } from 'pinia'
import api from '@/services/api'

export const useRendezVousStore = defineStore('rendezVous', () => {
  const miens = ref([])

  // Le serveur calcule la fin et confirme le rendez-vous.
  async function reserver(serviceId, debut) {
    const { data } = await api.post('/rendez-vous', { serviceId, debut })
    return data
  }

  // Les rendez-vous du client connecté : periode vaut « avenir » ou « passe ».
  async function chargerMiens(periode) {
    const { data } = await api.get('/rendez-vous/miens', { params: { periode } })
    miens.value = data
  }

  // Le client ou l’entreprise annule. L’API vérifie qui a le droit.
  async function annuler(id) {
    await api.patch(`/rendez-vous/${id}/annuler`)
  }

  return { miens, reserver, chargerMiens, annuler }
})
