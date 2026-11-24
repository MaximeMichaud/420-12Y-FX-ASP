import { ref } from 'vue'
import { defineStore } from 'pinia'

export const useServiceStore = defineStore('service', () => {
  const etat = ref('verification')

  async function verifierDisponibilite() {
    etat.value = 'verification'
    try {
      const reponse = await fetch('/api/health', { signal: AbortSignal.timeout(5000) })
      const disponible = reponse.ok && (await reponse.json()).status === 'ok'
      etat.value = disponible ? 'disponible' : 'indisponible'
    } catch {
      etat.value = 'indisponible'
    }
  }

  return { etat, verifierDisponibilite }
})
