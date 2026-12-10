<script setup>
import { onMounted, reactive, ref } from 'vue'
import CategoryFilter from '@/components/CategoryFilter.vue'
import LogoEntreprise from '@/components/LogoEntreprise.vue'
import Pagination from '@/components/Pagination.vue'
import ProximityControl from '@/components/ProximityControl.vue'
import SearchBar from '@/components/SearchBar.vue'
import { useAuthStore } from '@/stores/auth'
import { useEntreprisesStore } from '@/stores/entreprises'
import { useProfilStore } from '@/stores/profil'
import { useServicesStore } from '@/stores/services'
import { lireErreur } from '@/utils/erreurs'
import { formaterPrix } from '@/utils/validation'

const auth = useAuthStore()
const entreprises = useEntreprisesStore()
const profil = useProfilStore()
const services = useServicesStore()
// rayonKm reste absent tant qu’il n’y a pas de point de départ : l’adresse du client, ou la position (lat, lng) que le visiteur donne.
const filtres = reactive({ q: '', categorieId: '', tri: '', rayonKm: undefined, lat: undefined, lng: undefined, page: 1, parPage: 6 })
const chargement = ref(true)
const message = ref('')

async function chercher() {
  message.value = ''
  chargement.value = true
  try {
    await entreprises.chercher(filtres)
  } catch (erreur) {
    message.value = lireErreur(erreur).message
  } finally {
    chargement.value = false
  }
}

// La position du visiteur reste dans filtres, en mémoire : elle part avec chaque recherche et disparaît quand la page est fermée.
function utiliserPosition({ lat, lng }) {
  Object.assign(filtres, { lat, lng, rayonKm: 25 })
  filtrer()
}

// Changer la recherche, la catégorie, le tri, le rayon ou la taille de page ramène à la page 1.
function filtrer() {
  filtres.page = 1
  chercher()
}

function allerPage(numero) {
  filtres.page = numero
  chercher()
}

function changerTaille(taille) {
  filtres.parPage = taille
  filtrer()
}

onMounted(async () => {
  try {
    await services.chargerCategories()
    // Le rayon part de l’adresse du profil : seul un client dont l’adresse a été localisée peut le régler.
    if (auth.role === 'client') {
      await profil.charger()
      if (profil.client?.latitude != null) filtres.rayonKm = 25
    }
  } catch (erreur) {
    message.value = lireErreur(erreur).message
  }
  await chercher()
})
</script>

<template>
  <main class="container py-5">
    <h1 class="h3 mb-3">Entreprises</h1>
    <!-- La catégorie et le tri relancent la recherche dès qu’ils changent ; le texte, avec le bouton ou Entrée. -->
    <form class="row g-2 align-items-end mb-4" role="search" novalidate @submit.prevent="filtrer">
      <SearchBar v-model="filtres.q" class="col-md-5" />
      <!-- CategoryFilter ne déclare pas d’événement change : Vue met @change sur sa div, où remonte le change du select. -->
      <CategoryFilter v-model="filtres.categorieId" :categories="services.categories" class="col-sm-6 col-md-3" @change="filtrer" />
      <div class="col-sm-6 col-md-2">
        <label for="tri" class="form-label">Trier</label>
        <select id="tri" v-model="filtres.tri" class="form-select" @change="filtrer">
          <option value="">Par nom</option>
          <option value="prix_asc">Prix croissant</option>
          <option value="prix_desc">Prix décroissant</option>
        </select>
      </div>
      <div class="col-md-2 d-grid">
        <button type="submit" class="btn btn-primary">Rechercher</button>
      </div>
      <!-- Comme la catégorie, le rayon relance la recherche quand le curseur est relâché. Le visiteur a d’abord le bouton « Utiliser ma position ». -->
      <ProximityControl
        v-if="filtres.rayonKm !== undefined || !auth.estConnecte"
        v-model="filtres.rayonKm"
        :origine="auth.estConnecte ? 'chez moi' : 'ma position'"
        class="col-md-5"
        @change="filtrer"
        @position="utiliserPosition"
      />
    </form>

    <div v-if="message" class="alert alert-danger" role="alert">{{ message }}</div>
    <p v-else-if="chargement" class="text-body-secondary" role="status">Chargement…</p>
    <p v-else-if="!entreprises.liste.length" class="text-body-secondary" role="status">Aucune entreprise ne correspond à votre recherche.</p>
    <template v-else>
      <ul class="list-unstyled row row-cols-1 row-cols-md-2 g-3">
        <li v-for="entreprise in entreprises.liste" :key="entreprise.id" class="col">
          <article class="card h-100">
            <div class="card-body">
              <div class="d-flex align-items-center gap-3 mb-2">
                <LogoEntreprise :nom="entreprise.nom" :logo="entreprise.logo" />
                <div>
                  <h2 class="h5 mb-0">
                    <RouterLink :to="{ name: 'fiche-entreprise', params: { id: entreprise.id } }">{{ entreprise.nom }}</RouterLink>
                  </h2>
                  <div class="small text-body-secondary">{{ entreprise.adresse }}</div>
                </div>
              </div>
              <p v-if="!entreprise.services.length" class="small text-body-secondary mb-0">Aucun service offert pour l’instant.</p>
              <template v-else>
                <!-- Les services de la catégorie choisie : tous si le nom de l’entreprise correspond, sinon ceux dont le nom correspond. -->
                <ul class="small mb-2 ps-3">
                  <li v-for="service in entreprise.services" :key="service.id">{{ service.nom }} · {{ formaterPrix(service.prix) }}</li>
                </ul>
                <div class="fw-semibold">À partir de {{ formaterPrix(entreprise.prixMin) }}</div>
              </template>
            </div>
          </article>
        </li>
      </ul>
      <Pagination :page="filtres.page" :pages="entreprises.pages" :total="entreprises.total" :par-page="filtres.parPage" @page="allerPage" @taille="changerTaille" />
    </template>
  </main>
</template>
