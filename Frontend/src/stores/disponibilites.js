import { ref } from 'vue'
import { defineStore } from 'pinia'
import api from '@/services/api'

export const useDisponibilitesStore = defineStore('disponibilites', () => {
  const plages = ref([])
  const blocages = ref([])

  async function chargerPlages() {
    const { data } = await api.get('/disponibilites')
    plages.value = data
  }

  // Après un ajout ou une suppression, la liste est relue : l’API la garde triée par jour et par heure.
  async function ajouterPlage(donnees) {
    await api.post('/disponibilites', donnees)
    await chargerPlages()
  }

  // L’API répond avec rendezVousAnnules : le nombre de rendez-vous à venir qui étaient dans cette plage.
  async function supprimerPlage(id) {
    const { data } = await api.delete(`/disponibilites/${id}`)
    await chargerPlages()
    return data
  }

  async function chargerBlocages() {
    const { data } = await api.get('/indisponibilites')
    blocages.value = data
  }

  // L’API répond avec le blocage et rendezVousAnnules : le nombre de rendez-vous annulés par ce blocage.
  async function ajouterBlocage(donnees) {
    const { data } = await api.post('/indisponibilites', donnees)
    await chargerBlocages()
    return data
  }

  async function supprimerBlocage(id) {
    await api.delete(`/indisponibilites/${id}`)
    await chargerBlocages()
  }

  return { plages, blocages, chargerPlages, ajouterPlage, supprimerPlage, chargerBlocages, ajouterBlocage, supprimerBlocage }
})
