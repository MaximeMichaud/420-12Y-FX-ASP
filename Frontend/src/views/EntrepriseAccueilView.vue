<script setup>
import { computed, onMounted, ref } from 'vue'
import LogoEntreprise from '@/components/LogoEntreprise.vue'
import { useProfilStore } from '@/stores/profil'
import { useServicesStore } from '@/stores/services'
import { lireErreur } from '@/utils/erreurs'
import { formaterPrix, formaterTelephone } from '@/utils/validation'

const profil = useProfilStore()
const services = useServicesStore()
const message = ref('')
const chargement = ref(true)

// L’API trie les services par catégorie : Map.groupBy garde cet ordre.
const servicesParCategorie = computed(() => Map.groupBy(services.mesServices, (service) => service.categorie.nom))

onMounted(async () => {
  try {
    await Promise.all([profil.charger(), services.chargerMesServices()])
  } catch (erreur) {
    message.value = lireErreur(erreur).message
  } finally {
    chargement.value = false
  }
})
</script>

<template>
  <main class="container py-5">
    <h1 class="h3 mb-2">Espace entreprise</h1>
    <div v-if="message" class="alert alert-danger" role="alert">{{ message }}</div>
    <p v-else-if="chargement" class="text-body-secondary" role="status">Chargement…</p>
    <template v-else>
      <section class="card mt-3" aria-labelledby="titre-fiche">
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

      <section class="mt-4" aria-labelledby="titre-services">
        <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
          <h2 id="titre-services" class="h4 mb-0">Mes services</h2>
          <RouterLink class="btn btn-primary" :to="{ name: 'service-nouveau' }">Publier un service</RouterLink>
        </div>
        <p v-if="!services.mesServices.length" class="text-body-secondary">Aucun service publié pour l’instant.</p>
        <div v-for="[categorie, liste] in servicesParCategorie" :key="categorie" class="mb-3">
          <h3 class="h6 text-body-secondary">{{ categorie }}</h3>
          <ul class="list-group">
            <li v-for="service in liste" :key="service.id" class="list-group-item d-flex align-items-center gap-3">
              <div class="flex-grow-1">
                <div class="fw-semibold">{{ service.nom }}</div>
                <div v-if="service.description" class="small text-body-secondary">{{ service.description }}</div>
              </div>
              <div class="text-end text-nowrap">
                <div>{{ formaterPrix(service.prix) }}</div>
                <div class="small text-body-secondary">{{ service.duree }} min</div>
              </div>
              <RouterLink
                class="btn btn-sm btn-outline-secondary"
                :to="{ name: 'service-modifier', params: { id: service.id } }"
                :aria-label="`Modifier ${service.nom}`"
              >Modifier</RouterLink>
            </li>
          </ul>
        </div>
      </section>
    </template>
  </main>
</template>
