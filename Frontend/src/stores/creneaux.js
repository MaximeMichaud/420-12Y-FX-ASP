import { ref } from 'vue'
import { defineStore } from 'pinia'
import api from '@/services/api'

export const useCreneauxStore = defineStore('creneaux', () => {
  const creneaux = ref([])
  let minuterie = null

  async function charger(serviceId, du, au) {
    const { data } = await api.get(`/services/${serviceId}/creneaux`, { params: { du, au } })
    creneaux.value = data
  }
  // Sondage : la liste se recharge seule toutes les 15 s, sans recharger la page.
  // On arrête d’abord l’ancien sondage : sinon, changer de semaine lancerait une deuxième minuterie.
  // Une erreur pendant le sondage garde la dernière liste ; l’essai suivant a lieu 15 s plus tard.
  function suivre(serviceId, du, au) {
    arreter()
    minuterie = setInterval(() => charger(serviceId, du, au).catch(() => {}), 15000)
    return charger(serviceId, du, au)
  }

  function arreter() {
    clearInterval(minuterie)
  }

  return { creneaux, suivre, arreter }
})
