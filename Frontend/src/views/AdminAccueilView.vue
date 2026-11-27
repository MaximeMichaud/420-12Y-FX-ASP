<script setup>
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
</script>

<template>
  <main class="container py-5">
    <h1 class="h3 mb-2">Administration</h1>
    <p class="text-body-secondary">Bonjour {{ auth.utilisateur?.prenom }}, vous êtes connecté en tant qu’administrateur.</p>
    <section class="card mt-4" aria-labelledby="titre-utilisateurs">
      <div class="card-body">
        <h2 id="titre-utilisateurs" class="h5 card-title">Soutien aux utilisateurs</h2>
        <p class="card-text">Recherchez un compte pour corriger ses renseignements, réinitialiser un mot de passe oublié ou changer son statut.</p>
        <RouterLink :to="{ name: 'admin-utilisateurs' }" class="btn btn-primary">Gérer les utilisateurs</RouterLink>
      </div>
    </section>
  </main>
</template>
