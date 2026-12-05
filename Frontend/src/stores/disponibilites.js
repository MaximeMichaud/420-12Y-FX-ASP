import { ref } from 'vue'
import { defineStore } from 'pinia'
import api from '@/services/api'

export const useDisponibilitesStore = defineStore('disponibilites', () => {
  const plages = ref([])

  async function chargerPlages() {
    const { data } = await api.get('/disponibilites')
    plages.value = data
  }

  // Après un ajout ou une suppression, la liste est relue : l’API la garde triée par jour et par heure.
  async function ajouterPlage(donnees) {
    await api.post('/disponibilites', donnees)
    await chargerPlages()
  }

  async function supprimerPlage(id) {
    await api.delete(`/disponibilites/${id}`)
    await chargerPlages()
  }

  return { plages, chargerPlages, ajouterPlage, supprimerPlage }
})
