import { ref } from 'vue'
import { defineStore } from 'pinia'
import api from '@/services/api'

export const useServicesStore = defineStore('services', () => {
  const categories = ref([])
  const mesServices = ref([])

  // Route publique : seulement les catégories actives, pour la liste déroulante.
  async function chargerCategories() {
    const { data } = await api.get('/categories')
    categories.value = data
  }

  async function chargerMesServices() {
    const { data } = await api.get('/services/miens')
    mesServices.value = data
  }

  async function publier(donnees) {
    const { data } = await api.post('/services', donnees)
    return data
  }

  async function modifier(id, donnees) {
    const { data } = await api.patch(`/services/${id}`, donnees)
    return data
  }

  return { categories, mesServices, chargerCategories, chargerMesServices, publier, modifier }
})
