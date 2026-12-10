<script setup>
// Navigation entre les pages d’une liste. Le composant ne charge rien : il annonce à la vue la page ou la taille demandée.
const TAILLES = [6, 12, 24]
defineProps({
  page: { type: Number, required: true },
  pages: { type: Number, required: true },
  total: { type: Number, required: true },
  parPage: { type: Number, required: true },
})
const emit = defineEmits(['page', 'taille'])
</script>

<template>
  <nav class="d-flex flex-wrap align-items-center gap-3 mt-4" aria-label="Pages de la liste">
    <button type="button" class="btn btn-outline-primary" :disabled="page <= 1" @click="emit('page', page - 1)">Précédent</button>
    <span>Page {{ page }} sur {{ pages }}</span>
    <button type="button" class="btn btn-outline-primary" :disabled="page >= pages" @click="emit('page', page + 1)">Suivant</button>
    <span class="text-body-secondary">{{ total }} résultat{{ total > 1 ? 's' : '' }}</span>
    <div class="d-flex align-items-center gap-2 ms-sm-auto">
      <label for="par-page" class="form-label mb-0">Par page</label>
      <select id="par-page" class="form-select w-auto" @change="emit('taille', Number($event.target.value))">
        <option v-for="taille in TAILLES" :key="taille" :value="taille" :selected="taille === parPage">{{ taille }}</option>
      </select>
    </div>
  </nav>
</template>
