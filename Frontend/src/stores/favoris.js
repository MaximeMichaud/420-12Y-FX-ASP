import { ref } from 'vue'
import { defineStore } from 'pinia'
import api from '@/services/api'
import { useAuthStore } from './auth'
import { lireErreur } from '@/utils/erreurs'

export const useFavorisStore = defineStore('favoris', () => {
  /*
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
    const { data } = await api.get('/favoris')
    appliquer(data)
  }

  async function enregistrer(donnees) {
    const { data } = await api.put('/favoris', donnees)
    appliquer(data)
  }
  return { utilisateur, client, entreprise, charger, enregistrer }
  */
  const liste = ref([])
  const enCours = ref(false)
  const message = ref('')

  function estFavori(id) {
    return liste.value.some(entreprise => entreprise.id === id)
  }

  async function charger() {
    liste.value = []
    message.value = ''
    enCours.value = true
    try {
      const { data } = await api.get('/entreprises/favoris')
      liste.value = data
    } catch (erreur) {
      message.value = lireErreur(erreur).message
    } finally {
      enCours.value = false
    }
  }

  async function changer(id) {
    if (enCours.value) return
    message.value = ''
    enCours.value = true
    try {
      if (estFavori(id)) {
        await api.delete(`/entreprises/favoris/${id}`)
        liste.value = liste.value.filter(entreprise => entreprise.id !== id)
      } else {
        const { data } = await api.put(`/entreprises/favoris/${id}`)
        liste.value.push(data)
      }
    } catch (erreur) {
      message.value = lireErreur(erreur).message
    } finally {
      enCours.value = false
    }
  }

  return { liste, enCours, message, charger, estFavori, changer }
})
