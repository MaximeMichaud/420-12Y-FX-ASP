<script setup>
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
</script>

<template>
  <main class="container py-5">
    <h1 class="h3 mb-2">Administration</h1>
    <p class="text-body-secondary">Bonjour {{ auth.utilisateur?.prenom }}, vous êtes connecté en tant qu’administrateur.</p>
  </main>
</template>
