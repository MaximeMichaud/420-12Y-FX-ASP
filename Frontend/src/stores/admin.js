import { ref } from 'vue'
import { defineStore } from 'pinia'
import api from '@/services/api'
import { useAuthStore } from './auth'

export const useAdminStore = defineStore('admin', () => {
  const utilisateurs = ref([])

  async function lister({ q, role, actif } = {}) {
    const params = Object.fromEntries(Object.entries({ q: q?.trim(), role, actif }).filter(([, valeur]) => valeur))
    const { data } = await api.get('/admin/utilisateurs', { params })
    utilisateurs.value = data
  }

  async function charger(id) {
    const { data } = await api.get(`/admin/utilisateurs/${id}`)
    return data
  }

  async function enregistrer(id, donnees) {
    const { data } = await api.put(`/admin/utilisateurs/${id}`, donnees)
    // An admin who corrects their own account sees the change in the navigation bar right away.
    const auth = useAuthStore()
    if (data.utilisateur.id === auth.utilisateur?.id) auth.utilisateur = data.utilisateur
    return data
  }

  const reinitialiserMotDePasse = (id, nouveauMotDePasse) =>
    api.put(`/admin/utilisateurs/${id}/mot-de-passe`, { nouveauMotDePasse })

  async function changerStatut(id, actif) {
    const { data } = await api.patch(`/admin/utilisateurs/${id}/statut`, { actif })
    const index = utilisateurs.value.findIndex((utilisateur) => utilisateur.id === id)
    if (index >= 0) utilisateurs.value[index] = { ...utilisateurs.value[index], actif: data.actif }
    return data
  }

  return { utilisateurs, lister, charger, enregistrer, reinitialiserMotDePasse, changerStatut }
})
