import { ref } from 'vue'
import { defineStore } from 'pinia'
import api from '@/services/api'

export const useAvisStore = defineStore('avis', () => {
  // Les avis du service consulté sur une fiche : { moyenne, nombre, avis }.
  const duService = ref(null)

  // Route publique : un visiteur lit les avis sans se connecter.
  async function chargerDuService(serviceId) {
    duService.value = null
    const { data } = await api.get(`/services/${serviceId}/avis`)
    duService.value = data
  }

  return { duService, chargerDuService }
})
