<script setup>
// Un indicateur du tableau de bord : un titre, une valeur déjà mise en forme et, au besoin, une précision.
defineProps({
  titre: { type: String, required: true },
  valeur: { type: [String, Number], required: true },
  aide: { type: String, default: '' },
})
</script>

<template>
  <div class="card h-100">
    <div class="card-body">
      <div class="small text-body-secondary">{{ titre }}</div>
      <div class="fs-3 fw-semibold">{{ valeur }}</div>
      <div v-if="aide" class="small text-body-secondary">{{ aide }}</div>
    </div>
  </div>
</template>
