import { ref } from 'vue'
import { defineStore } from 'pinia'
import api from '@/services/api'

export const useEntreprisesStore = defineStore('entreprises', () => {
  const fiche = ref(null)
  // La liste ne contient que la page demandée : le serveur donne aussi le total et le nombre de pages.
  const liste = ref([])
  const total = ref(0)
  const pages = ref(0)

  // Paramètres vides retirés : l’API reçoit seulement les filtres choisis. Le rayon n’existe qu’avec un point de départ.
  async function chercher(filtres) {
    const params = Object.fromEntries(Object.entries({ ...filtres, q: filtres.q.trim() }).filter(([, valeur]) => valeur !== '' && valeur !== undefined))
    const { data } = await api.get('/entreprises', { params })
    liste.value = data.entreprises
    total.value = data.total
    pages.value = data.pages
  }

  // Route publique : un visiteur peut consulter la fiche sans se connecter.
  async function chargerFiche(id) {
    fiche.value = null
    const { data } = await api.get(`/entreprises/${id}`)
    fiche.value = data
  }

  return { fiche, liste, total, pages, chercher, chargerFiche }
})
