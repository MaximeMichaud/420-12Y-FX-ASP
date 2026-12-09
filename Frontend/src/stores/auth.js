import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import api from '@/services/api'

const CLE_JETON = 'gestion-rdv.jeton'

const ACCUEIL_PAR_ROLE = { client: 'client-accueil', entreprise: 'entreprise-accueil', admin: 'admin-accueil' }

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem(CLE_JETON))
  const utilisateur = ref(null)

  const estConnecte = computed(() => Boolean(token.value && utilisateur.value))
  const role = computed(() => utilisateur.value?.role ?? null)
  const accueil = computed(() => ({ name: ACCUEIL_PAR_ROLE[role.value] ?? 'accueil' }))

  function ouvrirSession(jeton, compte) {
    token.value = jeton
    utilisateur.value = compte
    localStorage.setItem(CLE_JETON, jeton)
  }

  function deconnecter() {
    token.value = null
    utilisateur.value = null
    localStorage.removeItem(CLE_JETON)
  }

  async function connecter(courriel, motDePasse) {
    const { data } = await api.post('/auth/connexion', { courriel, motDePasse })
    ouvrirSession(data.token, data.utilisateur)
  }

  // Pour le compte que son propriétaire a désactivé lui-même : l’API le réactive et répond comme la connexion.
  async function reactiver(courriel, motDePasse) {
    const { data } = await api.post('/auth/reactivation', { courriel, motDePasse })
    ouvrirSession(data.token, data.utilisateur)
  }

  // Recharge le compte du jeton conservé quand la page s’ouvre ou est rechargée.
  async function restaurerSession() {
    if (!token.value) return
    try {
      const { data } = await api.get('/auth/moi')
      utilisateur.value = data.utilisateur
    } catch {
      deconnecter()
    }
  }

  const inscrire = (donnees) => api.post('/auth/inscription', donnees)
  const inscrireEntreprise = (donnees) => api.post('/auth/inscription-entreprise', donnees)

  async function desactiverCompte() {
    await api.post('/profil/desactivation')
    deconnecter()
  }

  return {
    token, utilisateur, estConnecte, role, accueil,
    connecter, reactiver, deconnecter, restaurerSession, inscrire, inscrireEntreprise, desactiverCompte,
  }
})
