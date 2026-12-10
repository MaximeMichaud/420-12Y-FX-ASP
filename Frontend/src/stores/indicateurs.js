import { ref } from 'vue'
import { defineStore } from 'pinia'
import api from '@/services/api'

export const useIndicateursStore = defineStore('indicateurs', () => {
  // { total, parStatut, revenusEstimes, tauxAnnulation, notes } pour la période demandée.
  const donnees = ref(null)

  // du et au sont des jours au format AAAA-MM-JJ ; au est compris. L’API calcule pour l’entreprise connectée.
  async function charger(du, au) {
    const { data } = await api.get('/indicateurs', { params: { du, au } })
    donnees.value = data
  }

  return { donnees, charger }
})
