<script setup>
import { onMounted, ref } from 'vue'
import LogoEntreprise from '@/components/LogoEntreprise.vue'
import { useProfilStore } from '@/stores/profil'
import { lireErreur } from '@/utils/erreurs'
import { formaterTelephone } from '@/utils/validation'

const profil = useProfilStore()
const message = ref('')

onMounted(async () => {
  try {
    await profil.charger()
  } catch (erreur) {
    message.value = lireErreur(erreur).message
  }
})
</script>

<template>
  <main class="container py-5">
    <h1 class="h3 mb-2">Espace entreprise</h1>
    <div v-if="message" class="alert alert-danger" role="alert">{{ message }}</div>
    <p v-else-if="!profil.entreprise" class="text-body-secondary" role="status">Chargement…</p>
    <section v-else class="card mt-3" aria-labelledby="titre-fiche">
      <div class="card-body">
        <div class="d-flex align-items-center gap-3 mb-3">
          <LogoEntreprise :nom="profil.entreprise.nom" :logo="profil.entreprise.logo" />
          <h2 id="titre-fiche" class="h4 card-title mb-0">{{ profil.entreprise.nom }}</h2>
        </div>
        <dl class="row mb-0">
          <dt class="col-sm-3">Adresse</dt>
          <dd class="col-sm-9">{{ profil.entreprise.adresse }}</dd>
          <dt class="col-sm-3">Téléphone</dt>
          <dd class="col-sm-9">{{ formaterTelephone(profil.entreprise.telephone) }}</dd>
          <template v-if="profil.entreprise.siteWeb">
            <dt class="col-sm-3">Site web</dt>
            <!-- L’API n’accepte que http et https : le lien ne peut pas exécuter de JavaScript. -->
            <dd class="col-sm-9"><a :href="profil.entreprise.siteWeb" target="_blank" rel="noopener">{{ profil.entreprise.siteWeb }}</a></dd>
          </template>
          <template v-if="profil.entreprise.description">
            <dt class="col-sm-3">Description</dt>
            <dd class="col-sm-9 mb-0">{{ profil.entreprise.description }}</dd>
          </template>
        </dl>
      </div>
    </section>
  </main>
</template>
