<script setup>
import { computed, nextTick, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import CreneauxPicker from '@/components/CreneauxPicker.vue'
import LogoEntreprise from '@/components/LogoEntreprise.vue'
import ReservationConfirm from '@/components/ReservationConfirm.vue'
import ServiceCard from '@/components/ServiceCard.vue'
import PageIntrouvableView from '@/views/PageIntrouvableView.vue'
import { useAuthStore } from '@/stores/auth'
import { useEntreprisesStore } from '@/stores/entreprises'
import { lireErreur } from '@/utils/erreurs'
import { JOURS, ORDRE_JOURS, formaterHeure, formaterJour, heureDe } from '@/utils/horaires'

const props = defineProps({ id: { type: String, required: true } })
const entreprises = useEntreprisesStore()
const chargement = ref(true)
const introuvable = ref(false)
const message = ref('')
const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const creneauChoisi = ref(null)
const succes = ref('')
// Seul un client réserve : un visiteur passe d’abord par la connexion ; une entreprise ou un admin consulte seulement.
const peutReserver = computed(() => !auth.estConnecte || auth.role === 'client')

// Le service choisi est dans l’adresse (?service=4) : après la connexion, le client revient sur les mêmes créneaux.
const serviceChoisi = computed(() => entreprises.fiche?.services.find((service) => service.id === Number(route.query.service)))

async function defiler(id) {
  await nextTick() // Attend que Vue affiche la section : avant, getElementById ne la trouve pas encore.
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
}

async function voirCreneaux(service) {
  creneauChoisi.value = null
  succes.value = ''
  await router.replace({ query: { service: service.id } })
  defiler('titre-creneaux')
}

// Un visiteur se connecte d’abord, puis revient sur les créneaux du même service.
function choisirCreneau(creneau) {
  succes.value = ''
  if (!auth.estConnecte) {
    router.push({ name: 'connexion', query: { redirection: route.fullPath, message: 'reserver' } })
  } else {
    creneauChoisi.value = creneau
    defiler('titre-reservation')
  }
}

// Le choix des créneaux revient : il recharge la liste, sans le créneau qui vient d’être réservé.
function reservationFaite(rendezVous) {
  succes.value = `Rendez-vous demandé : ${serviceChoisi.value.nom}, ${formaterJour(rendezVous.debut)} à ${heureDe(rendezVous.debut)}. Il est en attente de confirmation par l’entreprise.`
  creneauChoisi.value = null
}

// Une ligne par jour, du lundi au dimanche : « 8 h à 12 h, 13 h à 17 h », ou « Fermé » sans plage.
const heuresOuverture = computed(() =>
  ORDRE_JOURS.map((jour) => {
    const plages = entreprises.fiche.disponibilites.filter((plage) => plage.jourSemaine === jour)
    const heures = plages.map((plage) => `${formaterHeure(plage.heureDebut)} à ${formaterHeure(plage.heureFin)}`).join(', ')
    return { jour: JOURS[jour], heures: heures || 'Fermé' }
  }),
)

onMounted(async () => {
  try {
    await entreprises.chargerFiche(props.id)
  } catch (erreur) {
    // Entreprise inconnue ou compte inactif : la même page 404 que pour une adresse inconnue.
    if (erreur.response?.status === 404) introuvable.value = true
    else message.value = lireErreur(erreur).message
  } finally {
    chargement.value = false
  }
})
</script>

<template>
  <PageIntrouvableView v-if="introuvable" />
  <main v-else class="container py-5">
    <div v-if="message" class="alert alert-danger" role="alert">{{ message }}</div>
    <p v-else-if="chargement" class="text-body-secondary" role="status">Chargement…</p>
    <template v-else>
      <div class="d-flex align-items-center gap-3 mb-3">
        <LogoEntreprise :nom="entreprises.fiche.nom" :logo="entreprises.fiche.logo" />
        <h1 class="h3 mb-0">{{ entreprises.fiche.nom }}</h1>
      </div>
      <p v-if="entreprises.fiche.description" class="lead">{{ entreprises.fiche.description }}</p>

      <div class="row g-4">
        <div class="col-lg-4">
          <section class="card" aria-labelledby="titre-coordonnees">
            <div class="card-body">
              <h2 id="titre-coordonnees" class="h5">Coordonnées</h2>
              <p class="mb-1">{{ entreprises.fiche.adresse }}</p>
              <!-- L’API n’accepte que http et https : le lien ne peut pas exécuter de JavaScript. -->
              <a v-if="entreprises.fiche.siteWeb" :href="entreprises.fiche.siteWeb" target="_blank" rel="noopener">{{ entreprises.fiche.siteWeb }}</a>
              <h2 class="h5 mt-4">Heures d’ouverture</h2>
              <ul class="list-unstyled mb-0">
                <li v-for="{ jour, heures } in heuresOuverture" :key="jour">
                  <span class="fw-semibold">{{ jour }}</span> : {{ heures }}
                </li>
              </ul>
            </div>
          </section>
        </div>

        <section class="col-lg-8" aria-labelledby="titre-services">
          <h2 id="titre-services" class="h5">Services</h2>
          <p v-if="!entreprises.fiche.services.length" class="text-body-secondary">Aucun service offert pour l’instant.</p>
          <div class="row row-cols-1 row-cols-md-2 g-3">
            <div v-for="service in entreprises.fiche.services" :key="service.id" class="col">
              <ServiceCard :service="service">
                <button
                  v-if="peutReserver"
                  type="button"
                  class="btn btn-sm mt-2"
                  :class="service.id === serviceChoisi?.id ? 'btn-primary' : 'btn-outline-primary'"
                  :aria-pressed="service.id === serviceChoisi?.id"
                  @click="voirCreneaux(service)"
                >Voir les créneaux</button>
              </ServiceCard>
            </div>
          </div>
          <div v-if="succes" class="alert alert-success mt-4" role="status">
            {{ succes }}
            <RouterLink :to="{ name: 'mes-rendez-vous' }" class="alert-link">Voir mes rendez-vous</RouterLink>
          </div>
          <ReservationConfirm
            v-if="serviceChoisi && creneauChoisi"
            class="mt-4"
            :entreprise="entreprises.fiche.nom"
            :service="serviceChoisi"
            :creneau="creneauChoisi"
            @reserve="reservationFaite"
            @retour="creneauChoisi = null"
          />
          <CreneauxPicker v-else-if="peutReserver && serviceChoisi" :service="serviceChoisi" class="mt-4" @choisir="choisirCreneau" />
        </section>
      </div>
    </template>
  </main>
</template>
