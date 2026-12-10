<script setup>
import { formaterDateHeure } from '@/utils/horaires'

// Les avis actifs d’un service : l’API ne renvoie jamais un avis désactivé par l’administrateur.
defineProps({ avis: { type: Array, required: true } })
</script>

<template>
  <ul class="list-group">
    <li v-for="unAvis in avis" :key="unAvis.id" class="list-group-item">
      <div class="d-flex flex-wrap justify-content-between gap-2">
        <span class="fw-semibold"><span class="text-warning" aria-hidden="true">★</span> {{ unAvis.note }} / 5</span>
        <span class="small text-body-secondary">{{ formaterDateHeure(unAvis.createdAt) }}</span>
      </div>
      <p v-if="unAvis.commentaire" class="mb-0 mt-1">{{ unAvis.commentaire }}</p>
    </li>
  </ul>
</template>
