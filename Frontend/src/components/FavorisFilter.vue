<script setup>
import EntreprisesListView from '@/views/EntreprisesListView.vue'
import { useAuthStore } from '@/stores/auth'
import { useEntreprisesStore } from '@/stores/entreprises'

/*
defineProps({ favoris: { type: Array, required: true } })
*/
// Chaîne vide : toutes les favoris.
const favorisId = defineModel({ type: [String, Number], default: '' })
const auth = useAuthStore()
const entreprises = useEntreprisesStore()

entreprises.$onAction(({ name, args }) => {
  if (name === 'chercher' && auth.role === 'client') args[0].favoris = favorisId.value
})

function filtrer() {
  document.querySelector('form[role="search"]').requestSubmit()
}
</script>

<template>
<div v-if="auth.role === 'client'" class="container" @change="filtrer">
  <div>
    <label for="filtre-favoris" class="form-label">Favoris</label>
    <select id="filtre-favoris" v-model="favorisId" class="form-select">
      <option value="">Toutes les entreprises</option>
      <option value="1">Mes favoris seulement</option>
      <!--
      <option value="">Toutes les favoris</option>
      <option v-for="favoris in favoris" :key="favoris.id" :value="favoris.id">{{ favoris.nom }}</option>
      -->
    </select>
  </div>
</div>
<EntreprisesListView />
</template>
