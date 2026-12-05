<script setup>
defineProps({ categories: { type: Array, required: true } })
// Chaîne vide : toutes les catégories.
const categorieId = defineModel({ type: [String, Number], default: '' })
</script>

<template>
  <div>
    <label for="filtre-categorie" class="form-label">Catégorie</label>
    <select id="filtre-categorie" v-model="categorieId" class="form-select">
      <option value="">Toutes les catégories</option>
      <option v-for="categorie in categories" :key="categorie.id" :value="categorie.id">{{ categorie.nom }}</option>
    </select>
  </div>
</template>
