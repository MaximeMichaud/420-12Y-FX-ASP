<script setup>
import { useAuthStore } from '@/stores/auth'
import { formaterJour, heureDe } from '@/utils/horaires'
import { COULEURS_STATUT, STATUTS } from '@/utils/libelles'
import { formaterPrix } from '@/utils/validation'

defineProps({ rendezVous: { type: Object, required: true } })
const emit = defineEmits(['annuler', 'evaluer'])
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
      <!-- Seul le client évalue, et seulement un rendez-vous terminé. Son avis donné, il ne peut plus le modifier. -->
      <div v-if="auth.role === 'client' && rendezVous.statut === 'termine'" class="mt-auto">
        <p v-if="rendezVous.avis" class="small mb-2">
          Mon avis : <span class="text-warning" aria-hidden="true">★</span> {{ rendezVous.avis.note }} / 5
          <span v-if="!rendezVous.avis.actif" class="text-body-secondary">(masqué par l’administrateur)</span>
        </p>
        <button v-else type="button" class="btn btn-sm btn-outline-primary" @click="emit('evaluer', rendezVous)">
          Donner mon avis
        </button>
      </div>
      <!-- Le client annule seulement un rendez-vous confirmé. L’entreprise annule aussi un rendez-vous terminé : le client n’est pas venu. -->
      <div v-if="rendezVous.statut === 'confirme' || (auth.role === 'entreprise' && rendezVous.statut === 'termine')" class="mt-auto">
        <button type="button" class="btn btn-sm btn-outline-danger" :aria-label="`Annuler ${rendezVous.service.nom}`" @click="emit('annuler', rendezVous)">
          {{ rendezVous.statut === 'termine' ? 'Annuler (client absent)' : 'Annuler' }}
        </button>
      </div>
    </div>
  </article>
</template>
