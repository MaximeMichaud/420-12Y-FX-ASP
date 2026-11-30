<script setup>
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
</script>

<template>
  <main class="container py-5">
    <section class="accueil-hero text-center mx-auto">
      <h1 class="display-6 fw-semibold mb-3">Gestion de rendez-vous</h1>
      <p class="lead mb-4">
        Prenez rendez-vous en ligne auprès d’entreprises de tous les secteurs, au moment qui vous convient.
      </p>
      <div v-if="auth.estConnecte">
        <RouterLink :to="auth.accueil" class="btn btn-primary btn-lg">Aller à mon espace</RouterLink>
      </div>
      <div v-else class="d-grid d-lg-flex gap-2 justify-content-center">
        <RouterLink :to="{ name: 'connexion' }" class="btn btn-primary btn-lg">Se connecter</RouterLink>
        <RouterLink :to="{ name: 'inscription' }" class="btn btn-outline-primary btn-lg">Créer un compte client</RouterLink>
        <RouterLink :to="{ name: 'inscription-entreprise' }" class="btn btn-outline-primary btn-lg">Inscrire mon entreprise</RouterLink>
      </div>
    </section>
  </main>
</template>
