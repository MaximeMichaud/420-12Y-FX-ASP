<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import ChampFormulaire from '@/components/ChampFormulaire.vue'
import { useServicesStore } from '@/stores/services'
import { lireErreur } from '@/utils/erreurs'
import { OBLIGATOIRE, estVide } from '@/utils/validation'

// Sans id, le formulaire publie un nouveau service ; avec l’id d’un service, il le modifie.
const props = defineProps({ id: { type: String, default: null } })
const titre = props.id ? 'Modifier un service' : 'Publier un service'
const libelleBouton = props.id ? 'Enregistrer' : 'Publier'

const services = useServicesStore()
const router = useRouter()
// Durée et délais en minutes, comme dans l’API.
const CHAMPS_MINUTES = [
  { cle: 'duree', label: 'Durée', aide: 'Temps réservé pour un rendez-vous.', minimum: 1, maximum: 1440 },
  { cle: 'delaiReservation', label: 'Délai de réservation', aide: 'Préavis minimal pour réserver (240 min = 4 h).', minimum: 0, maximum: 43200 },
  { cle: 'delaiAnnulation', label: 'Délai d’annulation', aide: 'Préavis minimal pour annuler (120 min = 2 h).', minimum: 0, maximum: 43200 },
]

// Avec type="number", v-model donne un nombre, ou '' si le champ est vide.
// Durée et délais commencent aux valeurs par défaut de l’API : 45 min, 4 h et 2 h.
const service = reactive({
  nom: '',
  categorieId: null,
  prix: '',
  duree: 45,
  delaiReservation: 240,
  delaiAnnulation: 120,
  description: '',
})
const erreurs = ref({})
const message = ref('')
const enCours = ref(false)
const introuvable = ref(false)

// L’aide d’un champ en minutes est toujours lue ; son erreur s’y ajoute quand il y en a une.
const descriptions = (cle) => (erreurs.value[cle] ? `service-${cle}-aide service-${cle}-erreur` : `service-${cle}-aide`)

onMounted(async () => {
  try {
    await services.chargerCategories()
    if (props.id) await chargerService()
  } catch (erreur) {
    message.value = lireErreur(erreur).message
  }
})

// Le service vient de « Mes services » : une entreprise n’y trouve que les siens.
async function chargerService() {
  await services.chargerMesServices()
  const existant = services.mesServices.find((s) => s.id === Number(props.id))
  if (!existant) {
    introuvable.value = true
    message.value = 'Service introuvable.'
    return
  }
  const { nom, categorieId, prix, duree, delaiReservation, delaiAnnulation, description } = existant
  // Le prix DECIMAL arrive en texte (« 25.00 ») : le champ numérique attend un nombre.
  Object.assign(service, { nom, categorieId, prix: Number(prix), duree, delaiReservation, delaiAnnulation, description: description ?? '' })
}

// Mêmes règles que l’API ; seule l’API sait si la catégorie est encore active.
function valider() {
  const e = {}
  if (estVide(service.nom)) e.nom = OBLIGATOIRE
  if (!service.categorieId) e.categorieId = OBLIGATOIRE
  if (service.prix === '') e.prix = OBLIGATOIRE
  else if (service.prix < 0) e.prix = 'Le prix doit être entre 0 et 999 999,99 $.'
  for (const { cle, minimum, maximum } of CHAMPS_MINUTES) {
    const valeur = service[cle]
    if (valeur === '') e[cle] = OBLIGATOIRE
    else if (!Number.isInteger(valeur) || valeur < minimum || valeur > maximum) e[cle] = `Nombre entier de minutes entre ${minimum} et ${maximum}.`
  }
  erreurs.value = e
  return Object.keys(e).length === 0
}

async function enregistrer() {
  message.value = ''
  if (!valider()) return
  enCours.value = true
  try {
    if (props.id) await services.modifier(props.id, { ...service })
    else await services.publier({ ...service })
    await router.push({ name: 'entreprise-accueil' })
  } catch (erreur) {
    const resultat = lireErreur(erreur)
    message.value = resultat.message
    erreurs.value = resultat.erreurs
  } finally {
    enCours.value = false
  }
}
</script>

<template>
  <main class="container py-5">
    <div class="carte-formulaire mx-auto">
      <h1 class="h3 mb-4">{{ titre }}</h1>
      <div v-if="message" class="alert alert-danger" role="alert">{{ message }}</div>
      <form v-if="!introuvable" novalidate @submit.prevent="enregistrer">
        <ChampFormulaire id="service-nom" v-model="service.nom" label="Nom du service" requis :erreur="erreurs.nom" />

        <div class="mb-3">
          <label for="service-categorie" class="form-label">Catégorie<span class="text-danger" aria-hidden="true"> *</span></label>
          <select
            id="service-categorie"
            v-model="service.categorieId"
            class="form-select"
            :class="{ 'is-invalid': erreurs.categorieId }"
            required
            :aria-invalid="erreurs.categorieId ? 'true' : undefined"
            :aria-describedby="erreurs.categorieId ? 'service-categorie-erreur' : undefined"
          >
            <option :value="null" disabled>Choisir une catégorie</option>
            <option v-for="categorie in services.categories" :key="categorie.id" :value="categorie.id">{{ categorie.nom }}</option>
          </select>
          <div v-if="erreurs.categorieId" id="service-categorie-erreur" class="invalid-feedback">{{ erreurs.categorieId }}</div>
        </div>

        <div class="mb-3">
          <label for="service-prix" class="form-label">Prix<span class="text-danger" aria-hidden="true"> *</span></label>
          <div class="input-group has-validation">
            <input
              id="service-prix"
              v-model="service.prix"
              type="number"
              min="0"
              step="0.01"
              class="form-control"
              :class="{ 'is-invalid': erreurs.prix }"
              required
              :aria-invalid="erreurs.prix ? 'true' : undefined"
              :aria-describedby="erreurs.prix ? 'service-prix-erreur' : undefined"
            >
            <span class="input-group-text">$</span>
            <div v-if="erreurs.prix" id="service-prix-erreur" class="invalid-feedback">{{ erreurs.prix }}</div>
          </div>
        </div>

        <div v-for="champ in CHAMPS_MINUTES" :key="champ.cle" class="mb-3">
          <label :for="`service-${champ.cle}`" class="form-label">{{ champ.label }}<span class="text-danger" aria-hidden="true"> *</span></label>
          <div class="input-group has-validation">
            <input
              :id="`service-${champ.cle}`"
              v-model="service[champ.cle]"
              type="number"
              :min="champ.minimum"
              :max="champ.maximum"
              step="1"
              class="form-control"
              :class="{ 'is-invalid': erreurs[champ.cle] }"
              required
              :aria-invalid="erreurs[champ.cle] ? 'true' : undefined"
              :aria-describedby="descriptions(champ.cle)"
            >
            <span class="input-group-text">min</span>
            <div v-if="erreurs[champ.cle]" :id="`service-${champ.cle}-erreur`" class="invalid-feedback">{{ erreurs[champ.cle] }}</div>
          </div>
          <div :id="`service-${champ.cle}-aide`" class="form-text">{{ champ.aide }}</div>
        </div>

        <ChampFormulaire id="service-description" v-model="service.description" label="Description" multiligne :erreur="erreurs.description" />

        <div class="d-flex flex-wrap gap-2">
          <button type="submit" class="btn btn-primary" :disabled="enCours">{{ enCours ? 'Envoi…' : libelleBouton }}</button>
          <RouterLink class="btn btn-outline-secondary" :to="{ name: 'entreprise-accueil' }">Annuler</RouterLink>
        </div>
      </form>
    </div>
  </main>
</template>
