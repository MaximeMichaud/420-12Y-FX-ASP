<script setup>
import { onMounted } from 'vue'
import EntrepriseView from '@/views/EntrepriseView.vue'
import { useAuthStore } from '@/stores/auth'
import { formaterPrix } from '@/utils/validation'
import { useEntreprisesStore } from '@/stores/entreprises'
import { useFavorisStore } from '@/stores/favoris'

defineProps({ id: String })
const auth = useAuthStore()
const entreprises = useEntreprisesStore()
const favoris = useFavorisStore()

onMounted(() => {
  if (auth.role === 'client') favoris.charger()
})
</script>

<template>
  <div v-if="auth.role === 'client' && entreprises.fiche?.id === Number(id)" class="container">
    <button :disabled="favoris.enCours" @click="favoris.changer(entreprises.fiche.id)">
      {{ favoris.estFavori(entreprises.fiche.id) ? 'Retirer des favoris' : 'Ajouter aux favoris' }}
    </button>
    <p v-if="favoris.message" role="alert">{{ favoris.message }}</p>
  </div>
  <EntrepriseView :key="id" :id="id" />

  <!--
<template>
  <article class="card h-100">
    <div class="card-body d-flex flex-column">
    </div>
  </article>
</template>


  -->
</template>
