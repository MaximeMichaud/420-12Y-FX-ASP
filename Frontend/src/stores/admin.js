import { ref } from 'vue'
import { defineStore } from 'pinia'
import api from '@/services/api'
import { useAuthStore } from './auth'

export const useAdminStore = defineStore('admin', () => {
  const utilisateurs = ref([])

  async function lister({ q, role, actif } = {}) {
    // Seuls les filtres remplis sont envoyés : l’API refuse un rôle vide.
    const params = {}
    if (q && q.trim()) params.q = q.trim()
    if (role) params.role = role
    if (actif) params.actif = actif
    const { data } = await api.get('/admin/utilisateurs', { params })
    utilisateurs.value = data
  }

  async function charger(id) {
    const { data } = await api.get(`/admin/utilisateurs/${id}`)
    return data
  }

  async function enregistrer(id, donnees) {
    const { data } = await api.put(`/admin/utilisateurs/${id}`, donnees)
    // Un admin qui corrige son propre compte voit le changement tout de suite dans la barre de navigation.
    const auth = useAuthStore()
    if (data.utilisateur.id === auth.utilisateur?.id) auth.utilisateur = data.utilisateur
    return data
  }

  const reinitialiserMotDePasse = (id, nouveauMotDePasse) =>
    api.put(`/admin/utilisateurs/${id}/mot-de-passe`, { nouveauMotDePasse })

  async function changerStatut(id, actif) {
    const { data } = await api.patch(`/admin/utilisateurs/${id}/statut`, { actif })
    const utilisateur = utilisateurs.value.find((u) => u.id === id)
    if (utilisateur) utilisateur.actif = data.actif
    return data
  }

  const categories = ref([])

  async function listerCategories() {
    const { data } = await api.get('/admin/categories')
    categories.value = data
  }

  // Après chaque changement, la liste est rechargée pour rester triée par nom.
  async function creerCategorie(nom) {
    const { data } = await api.post('/admin/categories', { nom })
    await listerCategories()
    return data
  }

  async function modifierCategorie(id, modifications) {
    const { data } = await api.patch(`/admin/categories/${id}`, modifications)
    await listerCategories()
    return data
  }

  async function supprimerCategorie(id) {
    await api.delete(`/admin/categories/${id}`)
    await listerCategories()
  }

  return {
    utilisateurs,
    lister,
    charger,
    enregistrer,
    reinitialiserMotDePasse,
    changerStatut,
    categories,
    listerCategories,
    creerCategorie,
    modifierCategorie,
    supprimerCategorie,
  }
})
