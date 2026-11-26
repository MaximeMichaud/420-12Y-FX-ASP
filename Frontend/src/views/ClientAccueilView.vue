<script setup>
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
</script>

<template>
  <main class="container py-5">
    <h1 class="h3 mb-2">Bonjour {{ auth.utilisateur?.prenom }}</h1>
    <p class="text-body-secondary">Bienvenue dans votre espace client.</p>
  </main>
</template>
