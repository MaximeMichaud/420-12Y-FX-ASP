import { ref } from 'vue'
import { defineStore } from 'pinia'
import api from '@/services/api'

export const useCalendrierStore = defineStore('calendrier', () => {
  const rendezVous = ref([])
  const blocages = ref([])
  const plages = ref([])

  // debut et fin sont des jours au format AAAA-MM-JJ ; fin est compris. La vue semaine et la vue mois lisent ces mêmes données.
  async function charger(debut, fin) {
    const { data } = await api.get('/calendrier', { params: { debut, fin } })
    rendezVous.value = data.rendezVous
    blocages.value = data.blocages
    plages.value = data.plages
  }

  // jour est une date à minuit, heure locale. Un rendez-vous appartient au jour de son début.
  const rendezVousDu = (jour) => rendezVous.value.filter((rdv) => new Date(rdv.debut).toDateString() === jour.toDateString())

  // Un blocage de plusieurs jours compte pour chaque jour qu’il couvre : il commence avant la fin du jour et finit après son début.
  function blocagesDu(jour) {
    const lendemain = new Date(jour.getFullYear(), jour.getMonth(), jour.getDate() + 1)
    return blocages.value.filter((blocage) => new Date(blocage.debut) < lendemain && new Date(blocage.fin) > jour)
  }

  return { rendezVous, blocages, plages, charger, rendezVousDu, blocagesDu }
})
