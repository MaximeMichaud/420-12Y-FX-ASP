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

  // Le client note le service d’un de ses rendez-vous terminés.
  const creer = (rendezVousId, { note, commentaire }) => api.post(`/rendez-vous/${rendezVousId}/avis`, { note, commentaire })

  // L’auteur corrige sa note ou son commentaire.
  const modifier = (id, { note, commentaire }) => api.patch(`/avis/${id}`, { note, commentaire })

  return { duService, chargerDuService, creer, modifier }
})
