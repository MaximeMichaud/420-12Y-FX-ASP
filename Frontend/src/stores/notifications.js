import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import api from '@/services/api'

export const useNotificationsStore = defineStore('notifications', () => {
  const liste = ref([])
  let minuterie = null

  // Le nombre affiché sur la cloche.
  const nonLues = computed(() => liste.value.filter((notification) => !notification.lue).length)

  // L’API renvoie seulement les notifications du compte connecté.
  async function charger() {
    const { data } = await api.get('/notifications')
    liste.value = data
  }

  // Sondage, comme pour les créneaux : la liste se recharge seule toutes les 30 s.
  // Une erreur garde la dernière liste ; l’essai suivant a lieu 30 s plus tard.
  function suivre() {
    arreter()
    minuterie = setInterval(() => charger().catch(() => {}), 30000)
    return charger().catch(() => {})
  }

  // À la déconnexion : le prochain compte ne doit pas voir la liste du précédent.
  function arreter() {
    clearInterval(minuterie)
    liste.value = []
  }

  async function marquerLue(id) {
    await api.patch(`/notifications/${id}/lue`)
    await charger()
  }

  async function toutMarquer() {
    await api.patch('/notifications/lues')
    await charger()
  }

  return { liste, nonLues, suivre, arreter, marquerLue, toutMarquer }
})
