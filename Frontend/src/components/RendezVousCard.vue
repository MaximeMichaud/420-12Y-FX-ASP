<script setup>
import { useAuthStore } from '@/stores/auth'
import { formaterJour, heureDe } from '@/utils/horaires'
import { COULEURS_STATUT, STATUTS } from '@/utils/libelles'
import { formaterPrix } from '@/utils/validation'

defineProps({ rendezVous: { type: Object, required: true } })
const emit = defineEmits(['annuler'])
const auth = useAuthStore()
</script>

<template>
  <article class="card h-100">
    <div class="card-body d-flex flex-column">
      <div class="d-flex flex-wrap align-items-start justify-content-between gap-2">
        <h2 class="h5 card-title mb-0">{{ rendezVous.service.nom }}</h2>
        <span class="badge" :class="`text-bg-${COULEURS_STATUT[rendezVous.statut]}`">{{ STATUTS[rendezVous.statut] }}</span>
      </div>
      <!-- Le client voit où il est attendu ; l’entreprise voit qui elle reçoit. -->
      <template v-if="auth.role === 'client'">
        <p class="mb-1 mt-2">
          <RouterLink :to="{ name: 'fiche-entreprise', params: { id: rendezVous.service.entreprise.id } }">
            {{ rendezVous.service.entreprise.nom }}
          </RouterLink>
        </p>
        <p class="small text-body-secondary">{{ rendezVous.service.entreprise.adresse }}</p>
      </template>
      <p v-else class="mt-2">Client : {{ rendezVous.client.prenom }} {{ rendezVous.client.nom }}</p>
      <p class="mb-1 jour-creneaux">{{ formaterJour(rendezVous.debut) }}</p>
      <p class="mb-1">{{ heureDe(rendezVous.debut) }} à {{ heureDe(rendezVous.fin) }}</p>
      <p class="fw-semibold">{{ formaterPrix(rendezVous.service.prix) }}</p>
      <!-- Seul un rendez-vous confirmé s’annule : le bouton n’apparaît pas s’il est annulé ou terminé. -->
      <div v-if="rendezVous.statut === 'confirme'" class="mt-auto">
        <button type="button" class="btn btn-sm btn-outline-danger" :aria-label="`Annuler ${rendezVous.service.nom}`" @click="emit('annuler', rendezVous)">
          Annuler
        </button>
      </div>
    </div>
  </article>
</template>
