import { ref } from 'vue'
import { defineStore } from 'pinia'
import api from '@/services/api'

export const useEntreprisesStore = defineStore('entreprises', () => {
  const fiche = ref(null)
  const liste = ref([])

  // Paramètres vides retirés : l’API reçoit seulement les filtres choisis. Le rayon n’existe qu’avec un point de départ.
  async function chercher(filtres) {
    const params = Object.fromEntries(Object.entries({ ...filtres, q: filtres.q.trim() }).filter(([, valeur]) => valeur !== '' && valeur !== undefined))
    const { data } = await api.get('/entreprises', { params })
    liste.value = data.entreprises
  }

  // Route publique : un visiteur peut consulter la fiche sans se connecter.
  async function chargerFiche(id) {
    fiche.value = null
    const { data } = await api.get(`/entreprises/${id}`)
    fiche.value = data
  }

  return { fiche, liste, chercher, chargerFiche }
})
