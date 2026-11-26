<template>
  <main class="container py-5 text-center">
    <h1 class="h3 mb-3">Page introuvable</h1>
    <p class="text-body-secondary">La page demandée n’existe pas ou a été déplacée.</p>
    <RouterLink :to="{ name: 'accueil' }" class="btn btn-primary">Retour à l’accueil</RouterLink>
  </main>
</template>
