<script setup>
import { computed } from 'vue'
import { useCalendrierStore } from '@/stores/calendrier'
import { JOURS, ORDRE_JOURS, formaterJour } from '@/utils/horaires'

// jours : toutes les dates du mois, du 1er au dernier jour.
const props = defineProps({ jours: { type: Array, required: true } })
const emit = defineEmits(['choisir'])
const calendrier = useCalendrierStore()

// La grille commence un lundi : un mois qui débute un jeudi a trois cases vides avant le 1er.
// getDay() donne 0 pour dimanche ; (getDay() + 6) % 7 donne 0 pour lundi et 6 pour dimanche.
const casesVides = computed(() => (props.jours[0].getDay() + 6) % 7)

// Une case par jour : le nombre de rendez-vous non annulés et la présence d’un blocage.
const cases = computed(() =>
  props.jours.map((jour) => ({
    jour,
    nombre: calendrier.rendezVousDu(jour).filter((rdv) => rdv.statut !== 'annule').length,
    bloque: calendrier.blocagesDu(jour).length > 0,
  })),
)
</script>

<template>
  <div>
    <!-- Les noms des jours sont masqués aux lecteurs d’écran : chaque case a déjà son jour dans son aria-label. -->
    <div class="grille-mois text-center fw-semibold small mb-1" aria-hidden="true">
      <div v-for="jour in ORDRE_JOURS" :key="jour">
        <span class="d-md-none">{{ JOURS[jour][0] }}</span>
        <span class="d-none d-md-inline">{{ JOURS[jour] }}</span>
      </div>
    </div>
    <div class="grille-mois">
      <div v-for="vide in casesVides" :key="`vide-${vide}`"></div>
      <button
        v-for="{ jour, nombre, bloque } in cases"
        :key="jour.getTime()"
        type="button"
        class="btn btn-outline-secondary d-flex flex-column align-items-center gap-1 px-1"
        :aria-label="`${formaterJour(jour)}, ${nombre} rendez-vous${bloque ? ', période bloquée' : ''}`"
        @click="emit('choisir', jour)"
      >
        <span>{{ jour.getDate() }}</span>
        <span v-if="nombre" class="badge text-bg-primary">{{ nombre }}</span>
        <span v-if="bloque" class="badge text-bg-dark">B</span>
      </button>
    </div>
    <p class="small text-body-secondary mt-3 mb-0">
      Le chiffre est le nombre de rendez-vous non annulés du jour. B : une période bloquée touche ce jour. Choisissez un jour pour ouvrir sa semaine.
    </p>
  </div>
</template>
