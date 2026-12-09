<script setup>
import { formaterJour, heureDe } from '@/utils/horaires'
import { COULEURS_STATUT, STATUTS } from '@/utils/libelles'
import { formaterPrix } from '@/utils/validation'

defineProps({ rendezVous: { type: Object, required: true } })
const emit = defineEmits(['annuler'])
</script>

<template>
  <article class="card h-100">
    <div class="card-body d-flex flex-column">
      <div class="d-flex flex-wrap align-items-start justify-content-between gap-2">
        <h2 class="h5 card-title mb-0">{{ rendezVous.service.nom }}</h2>
        <span class="badge" :class="`text-bg-${COULEURS_STATUT[rendezVous.statut]}`">{{ STATUTS[rendezVous.statut] }}</span>
      </div>
      <p class="mb-1 mt-2">
        <RouterLink :to="{ name: 'fiche-entreprise', params: { id: rendezVous.service.entreprise.id } }">
          {{ rendezVous.service.entreprise.nom }}
        </RouterLink>
      </p>
      <p class="small text-body-secondary">{{ rendezVous.service.entreprise.adresse }}</p>
      <p class="mb-1 jour-creneaux">{{ formaterJour(rendezVous.debut) }}</p>
      <p class="mb-1">{{ heureDe(rendezVous.debut) }} à {{ heureDe(rendezVous.fin) }}</p>
      <p class="fw-semibold">{{ formaterPrix(rendezVous.service.prix) }}</p>
      <!-- Seul un rendez-vous en attente s’annule : le bouton n’apparaît pas pour les autres statuts. -->
      <div v-if="rendezVous.statut === 'en_attente'" class="mt-auto">
        <button type="button" class="btn btn-sm btn-outline-danger" :aria-label="`Annuler ${rendezVous.service.nom}`" @click="emit('annuler', rendezVous)">
          Annuler
        </button>
      </div>
    </div>
  </article>
</template>
