import { ref } from 'vue'
import { defineStore } from 'pinia'
import api from '@/services/api'

export const useProfilStore = defineStore('profil', () => {
  const utilisateur = ref(null)
  const entreprise = ref(null)

  async function charger() {
    utilisateur.value = null
    entreprise.value = null
    const { data } = await api.get('/profil')
    utilisateur.value = data.utilisateur
    entreprise.value = data.entreprise
  }

  return { utilisateur, entreprise, charger }
})
