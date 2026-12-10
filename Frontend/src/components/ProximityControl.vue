<script setup>
import { ref } from 'vue'

// Rayon en km autour de l’adresse du client, ou de la position que le visiteur accepte de donner.
// L’API cherche dans un carré : quelques entreprises un peu plus loin que le rayon peuvent apparaître (document « Calcul de distances »).
// Sans rayon, il n’y a pas encore de point de départ : le composant offre de demander la position au navigateur.
const rayonKm = defineModel({ type: Number })
defineProps({ origine: { type: String, default: 'chez moi' } })
const emit = defineEmits(['position'])
const refus = ref(false)

// Le navigateur demande l’autorisation à ce clic seulement. La position part vers la vue : rien n’est enregistré.
function localiser() {
  refus.value = false
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => emit('position', { lat: coords.latitude, lng: coords.longitude }),
    () => (refus.value = true),
  )
}
</script>

<template>
  <div>
    <template v-if="rayonKm !== undefined">
      <label for="rayon" class="form-label">Rayon autour de {{ origine }} : {{ rayonKm }} km</label>
      <input id="rayon" v-model.number="rayonKm" type="range" class="form-range" min="5" max="300" step="5">
    </template>
    <template v-else>
      <button type="button" class="btn btn-outline-primary" @click="localiser">Utiliser ma position</button>
      <p v-if="refus" class="small text-body-secondary mt-2 mb-0" role="status">Position non obtenue : la liste reste sans filtre de rayon.</p>
    </template>
  </div>
</template>
