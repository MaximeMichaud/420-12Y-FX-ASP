<template>
  <main class="container py-5">
    <h1 class="h3 mb-2">Administration</h1>
    <p class="text-body-secondary">Vous êtes connecté en tant qu’administrateur.</p>
    <section class="card mt-4" aria-labelledby="titre-utilisateurs">
      <div class="card-body">
        <h2 id="titre-utilisateurs" class="h5 card-title">Soutien aux utilisateurs</h2>
        <p class="card-text">Recherchez un compte pour corriger ses renseignements, réinitialiser un mot de passe oublié ou changer son statut.</p>
        <RouterLink :to="{ name: 'admin-utilisateurs' }" class="btn btn-primary">Gérer les utilisateurs</RouterLink>
      </div>
    </section>
    <section class="card mt-4" aria-labelledby="titre-moderation">
      <div class="card-body">
        <h2 id="titre-moderation" class="h5 card-title">Modération</h2>
        <p class="card-text">Désactivez un service ou un avis qui ne respecte pas les règles de la plateforme. Rien n’est supprimé : vous pouvez le réactiver.</p>
        <RouterLink :to="{ name: 'admin-moderation' }" class="btn btn-primary">Modérer les services et les avis</RouterLink>
      </div>
    </section>
  </main>
</template>
