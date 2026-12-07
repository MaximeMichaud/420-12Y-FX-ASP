<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useCreneauxStore } from '@/stores/creneaux'
import { lireErreur } from '@/utils/erreurs'
import { formaterJour, heureDe, jourIso } from '@/utils/horaires'

const props = defineProps({ service: { type: Object, required: true } })
const emit = defineEmits(['choisir'])
const creneaux = useCreneauxStore()
const chargement = ref(true)
const message = ref('')

// Sept jours à la fois, à partir d’aujourd’hui. plusJours avance dans le calendrier et non de 24 h : un jour peut durer 23 ou 25 h.
const aujourdhui = new Date()
aujourdhui.setHours(0, 0, 0, 0)
const debut = ref(aujourdhui)
const plusJours = (date, jours) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + jours)
const fin = computed(() => plusJours(debut.value, 6))

// Les créneaux regroupés par jour, dans l’ordre donné par l’API.
const parJour = computed(() => {
  const jours = new Map()
  for (const creneau of creneaux.creneaux) {
    const jour = formaterJour(creneau.debut)
    jours.set(jour, [...(jours.get(jour) ?? []), creneau])
  }
  return [...jours]
})

async function charger() {
  message.value = ''
  chargement.value = true
  try {
    await creneaux.suivre(props.service.id, jourIso(debut.value), jourIso(fin.value))
  } catch (erreur) {
    message.value = lireErreur(erreur).message
  } finally {
    chargement.value = false
  }
}

function deplacer(jours) {
  debut.value = plusJours(debut.value, jours)
  charger()
}

onMounted(charger)
watch(() => props.service.id, charger) // Changer de service garde ce composant : onMounted ne se relance pas.
// Le sondage vit dans le store : on l’arrête quand ce choix disparaît (page quittée ou confirmation ouverte).
onUnmounted(creneaux.arreter)
</script>

<template>
  <section aria-labelledby="titre-creneaux">
    <h2 id="titre-creneaux" class="h5">Créneaux libres : {{ service.nom }}</h2>
    <p class="small text-body-secondary">Durée : {{ service.duree }} min. La liste se met à jour toute seule toutes les 15 secondes.</p>
    <div class="d-flex flex-wrap align-items-center gap-2 mb-3">
      <button type="button" class="btn btn-outline-secondary btn-sm" :disabled="debut <= aujourdhui" @click="deplacer(-7)">Semaine précédente</button>
      <span>Du {{ formaterJour(debut) }} au {{ formaterJour(fin) }}</span>
      <button type="button" class="btn btn-outline-secondary btn-sm" @click="deplacer(7)">Semaine suivante</button>
    </div>
    <div v-if="message" class="alert alert-danger" role="alert">{{ message }}</div>
    <p v-else-if="chargement" class="text-body-secondary" role="status">Chargement…</p>
    <p v-else-if="!parJour.length" class="text-body-secondary">Aucun créneau libre pendant ces sept jours.</p>
    <template v-else>
      <div v-for="[jour, liste] in parJour" :key="jour" class="mb-3">
        <h3 class="h6 jour-creneaux">{{ jour }}</h3>
        <div class="d-flex flex-wrap gap-2">
          <button
            v-for="creneau in liste"
            :key="creneau.debut"
            type="button"
            class="btn btn-outline-primary btn-sm"
            :aria-label="`${jour}, ${heureDe(creneau.debut)}`"
            @click="emit('choisir', creneau)"
          >{{ heureDe(creneau.debut) }}</button>
        </div>
      </div>
    </template>
  </section>
</template>
