<script setup>
// Rayon en km autour de l’adresse du client. L’API cherche dans un carré : quelques entreprises
// un peu plus loin que le rayon peuvent apparaître (document « Calcul de distances »).
const rayonKm = defineModel({ type: Number, default: 25 })
</script>

<template>
  <div>
    <label for="rayon" class="form-label">Rayon autour de chez moi : {{ rayonKm }} km</label>
    <input id="rayon" v-model.number="rayonKm" type="range" class="form-range" min="5" max="300" step="5">
  </div>
</template>
