<script setup>
// La note moyenne d’un service, par exemple « ★ 4,5 / 5 (2 avis) », ou « Aucun avis ».
defineProps({
  moyenne: { type: Number, default: null },
  nombre: { type: Number, default: 0 },
})
</script>

<template>
  <span v-if="moyenne === null" class="small text-body-secondary">Aucun avis</span>
  <span v-else class="small">
    <span class="text-warning" aria-hidden="true">★</span>
    <!-- toLocaleString écrit la virgule du français : 4.5 devient « 4,5 ». -->
    {{ moyenne.toLocaleString('fr-CA') }} / 5
    <span class="text-body-secondary">({{ nombre }} avis)</span>
  </span>
</template>
