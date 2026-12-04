import { ref } from 'vue'
import { defineStore } from 'pinia'
import api from '@/services/api'

export const useServicesStore = defineStore('services', () => {
  const mesServices = ref([])

  async function chargerMesServices() {
    const { data } = await api.get('/services/miens')
    mesServices.value = data
  }

  return { mesServices, chargerMesServices }
})
