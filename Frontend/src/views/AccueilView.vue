<script setup>
import { onMounted } from 'vue'
import { useServiceStore } from '@/stores/service'

const service = useServiceStore()
const messages = {
  verification: 'Vérification de la connexion…',
  disponible: 'API en ligne',
  indisponible: 'Connexion à l’API impossible',
}

onMounted(service.verifierDisponibilite)
</script>

<template>
  <main class="container accueil py-5">
    <h1 class="fw-semibold mb-4">Gestion de rendez-vous</h1>
    <section class="bg-white border rounded-3 p-4" aria-labelledby="titre-etat">
      <h2 id="titre-etat" class="h5 mb-3">État du service</h2>
      <p class="d-flex align-items-center gap-2 mb-0" role="status">
        <span class="voyant" :data-etat="service.etat" aria-hidden="true"></span>
        {{ messages[service.etat] }}
      </p>
      <button
        v-if="service.etat === 'indisponible'"
        type="button"
        class="btn btn-outline-primary mt-3"
        @click="service.verifierDisponibilite"
      >
        Réessayer
      </button>
    </section>
  </main>
</template>
