import { ref } from 'vue'
import { defineStore } from 'pinia'
import api from '@/services/api'
import { useAuthStore } from './auth'

export const useProfilStore = defineStore('profil', () => {
  const utilisateur = ref(null)
  const client = ref(null)
  const entreprise = ref(null)

  function appliquer(donnees) {
    utilisateur.value = donnees.utilisateur
    client.value = donnees.client
    entreprise.value = donnees.entreprise
    useAuthStore().utilisateur = donnees.utilisateur
  }

  async function charger() {
    utilisateur.value = null
    client.value = null
    entreprise.value = null
    const { data } = await api.get('/profil')
    appliquer(data)
  }

  async function enregistrer(donnees) {
    const { data } = await api.put('/profil', donnees)
    appliquer(data)
  }

  const changerMotDePasse = (motDePasseActuel, nouveauMotDePasse) =>
    api.put('/profil/mot-de-passe', { motDePasseActuel, nouveauMotDePasse })

  return { utilisateur, client, entreprise, charger, enregistrer, changerMotDePasse }
})
