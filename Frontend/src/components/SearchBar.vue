<script setup>
const recherche = defineModel({ type: String, default: '' })
</script>

<template>
  <div>
    <label for="recherche" class="form-label">Entreprise ou service</label>
    <input id="recherche" v-model="recherche" type="search" class="form-control" placeholder="Ex. : changement d’huile" maxlength="100">
  </div>
</template>
