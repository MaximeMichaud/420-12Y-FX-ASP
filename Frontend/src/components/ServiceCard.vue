<script setup>
import { formaterPrix } from '@/utils/validation'

defineProps({ service: { type: Object, required: true } })
</script>

<template>
  <article class="card h-100">
    <div class="card-body d-flex flex-column">
      <div class="small text-body-secondary">{{ service.categorie.nom }}</div>
      <h3 class="h6 card-title">{{ service.nom }}</h3>
      <p v-if="service.description" class="card-text small">{{ service.description }}</p>
      <div class="mt-auto d-flex flex-wrap justify-content-between gap-2">
        <span><span class="fw-semibold">{{ formaterPrix(service.prix) }}</span> · {{ service.duree }} min</span>
        <!-- La note est celle du service, jamais une moyenne de toute l’entreprise. -->
        <span class="small text-body-secondary">{{ service.noteMoyenne === null ? 'Aucun avis' : `Note : ${service.noteMoyenne} / 5` }}</span>
      </div>
      <!-- Place pour un bouton, par exemple « Voir les créneaux » sur la fiche publique. -->
      <slot />
    </div>
  </article>
</template>
