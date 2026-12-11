<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import IndisponibiliteForm from '@/components/IndisponibiliteForm.vue'
import { useDisponibilitesStore } from '@/stores/disponibilites'
import { lireErreur } from '@/utils/erreurs'
import { JOURS, ORDRE_JOURS, formaterDateHeure, formaterHeure } from '@/utils/horaires'
import { OBLIGATOIRE } from '@/utils/validation'

const disponibilites = useDisponibilitesStore()
const chargement = ref(true)
const message = ref('')
const succes = ref('')

// Les plages de chaque jour, du lundi au dimanche ; l’API les trie déjà par heure.
const semaine = computed(() =>
  ORDRE_JOURS.map((jour) => ({ jour, plages: disponibilites.plages.filter((plage) => plage.jourSemaine === jour) })),
)

// Avec type="time", v-model donne l’heure au format HH:MM, celui qu’attend l’API.
const nouvelle = reactive({ jourSemaine: 1, heureDebut: '09:00', heureFin: '17:00' })
const erreurs = ref({})
const enCours = ref(false)

const libellePlage = (plage) => `${formaterHeure(plage.heureDebut)} à ${formaterHeure(plage.heureFin)}`

onMounted(async () => {
  try {
    await Promise.all([disponibilites.chargerPlages(), disponibilites.chargerBlocages()])
  } catch (erreur) {
    message.value = lireErreur(erreur).message
  } finally {
    chargement.value = false
  }
})

// Le chevauchement et la minute au quart d’heure sont vérifiés par l’API.
function valider() {
  const e = {}
  if (!nouvelle.heureDebut) e.heureDebut = OBLIGATOIRE
  if (!nouvelle.heureFin) e.heureFin = OBLIGATOIRE
  if (!e.heureDebut && !e.heureFin && nouvelle.heureFin <= nouvelle.heureDebut) e.heureFin = 'La fin doit être après le début.'
  erreurs.value = e
  return Object.keys(e).length === 0
}

async function ajouter() {
  message.value = ''
  succes.value = ''
  if (!valider()) return
  enCours.value = true
  try {
    await disponibilites.ajouterPlage({ ...nouvelle })
    succes.value = `Plage ajoutée : ${JOURS[nouvelle.jourSemaine].toLowerCase()}, ${libellePlage(nouvelle)}.`
  } catch (erreur) {
    const resultat = lireErreur(erreur)
    message.value = resultat.message
    erreurs.value = resultat.erreurs
  } finally {
    enCours.value = false
  }
}

// Retirer une plage ou bloquer une période annule les rendez-vous qui s’y trouvent : le message dit combien.
function libelleAnnules(nombre) {
  if (nombre === 0) return 'Aucun rendez-vous annulé.'
  return nombre === 1 ? '1 rendez-vous annulé.' : `${nombre} rendez-vous annulés.`
}

async function supprimer(plage) {
  message.value = ''
  succes.value = ''
  try {
    const { rendezVousAnnules } = await disponibilites.supprimerPlage(plage.id)
    succes.value = `Plage supprimée : ${JOURS[plage.jourSemaine].toLowerCase()}, ${libellePlage(plage)}. ${libelleAnnules(rendezVousAnnules)}`
  } catch (erreur) {
    message.value = lireErreur(erreur).message
  }
}

const libelleBlocage = (blocage) => `Du ${formaterDateHeure(blocage.debut)} au ${formaterDateHeure(blocage.fin)}`

// Le formulaire affiche ses propres erreurs ; le succès s’affiche en haut, comme pour les plages.
// rendezVousAnnules : le nombre de rendez-vous que ce blocage vient d’annuler.
function blocageAjoute(rendezVousAnnules) {
  message.value = ''
  succes.value = `Période bloquée. ${libelleAnnules(rendezVousAnnules)}`
}

async function supprimerBlocage(blocage) {
  message.value = ''
  succes.value = ''
  try {
    await disponibilites.supprimerBlocage(blocage.id)
    succes.value = 'Le blocage est supprimé.'
  } catch (erreur) {
    message.value = lireErreur(erreur).message
  }
}
</script>

<template>
  <main class="container py-5">
    <div class="carte-formulaire mx-auto">
      <h1 class="h3 mb-2">Mes horaires</h1>
      <p class="text-body-secondary">Vos heures d’ouverture reviennent chaque semaine. Les clients réservent seulement pendant ces heures. Supprimer une plage annule les rendez-vous à venir qui s’y trouvent.</p>
      <div v-if="succes" class="alert alert-success" role="status">{{ succes }}</div>
      <div v-if="message" class="alert alert-danger" role="alert">{{ message }}</div>
      <p v-if="chargement" class="text-body-secondary" role="status">Chargement…</p>
      <template v-else>
        <section aria-labelledby="titre-heures">
          <h2 id="titre-heures" class="h5">Heures d’ouverture</h2>
          <ul class="list-group mb-4">
            <li v-for="{ jour, plages } in semaine" :key="jour" class="list-group-item d-flex flex-wrap align-items-center gap-2">
              <span class="jour-semaine fw-semibold">{{ JOURS[jour] }}</span>
              <span v-if="!plages.length" class="text-body-secondary">Fermé</span>
              <span v-for="plage in plages" :key="plage.id" class="plage-horaire">
                {{ libellePlage(plage) }}
                <button
                  type="button"
                  class="btn-close"
                  :aria-label="`Supprimer la plage du ${JOURS[jour].toLowerCase()}, ${libellePlage(plage)}`"
                  @click="supprimer(plage)"
                ></button>
              </span>
            </li>
          </ul>
        </section>

        <section aria-labelledby="titre-ajout">
          <h2 id="titre-ajout" class="h5">Ajouter une plage</h2>
          <form novalidate @submit.prevent="ajouter">
            <div class="row g-2">
              <div class="col-sm-4">
                <label for="plage-jour" class="form-label">Jour</label>
                <select id="plage-jour" v-model="nouvelle.jourSemaine" class="form-select">
                  <option v-for="jour in ORDRE_JOURS" :key="jour" :value="jour">{{ JOURS[jour] }}</option>
                </select>
              </div>
              <div class="col-6 col-sm-4">
                <label for="plage-debut" class="form-label">De</label>
                <input
                  id="plage-debut"
                  v-model="nouvelle.heureDebut"
                  type="time"
                  step="900"
                  class="form-control"
                  :class="{ 'is-invalid': erreurs.heureDebut }"
                  required
                  :aria-invalid="erreurs.heureDebut ? 'true' : undefined"
                  :aria-describedby="erreurs.heureDebut ? 'plage-debut-erreur' : undefined"
                >
                <div v-if="erreurs.heureDebut" id="plage-debut-erreur" class="invalid-feedback">{{ erreurs.heureDebut }}</div>
              </div>
              <div class="col-6 col-sm-4">
                <label for="plage-fin" class="form-label">À</label>
                <input
                  id="plage-fin"
                  v-model="nouvelle.heureFin"
                  type="time"
                  step="900"
                  class="form-control"
                  :class="{ 'is-invalid': erreurs.heureFin }"
                  required
                  :aria-invalid="erreurs.heureFin ? 'true' : undefined"
                  :aria-describedby="erreurs.heureFin ? 'plage-fin-erreur' : undefined"
                >
                <div v-if="erreurs.heureFin" id="plage-fin-erreur" class="invalid-feedback">{{ erreurs.heureFin }}</div>
              </div>
            </div>
            <div class="form-text">Heures au quart d’heure : 00, 15, 30 ou 45 minutes.</div>
            <button type="submit" class="btn btn-primary mt-3" :disabled="enCours">{{ enCours ? 'Envoi…' : 'Ajouter' }}</button>
          </form>
        </section>

        <hr class="my-4">
        <section aria-labelledby="titre-blocages">
          <h2 id="titre-blocages" class="h5">Périodes bloquées</h2>
          <p class="text-body-secondary small">Aucun créneau n’est offert pendant une période bloquée.</p>
          <p v-if="!disponibilites.blocages.length" class="text-body-secondary">Aucune période bloquée.</p>
          <ul v-else class="list-group mb-4">
            <li v-for="blocage in disponibilites.blocages" :key="blocage.id" class="list-group-item d-flex align-items-center gap-3">
              <div class="flex-grow-1">
                <div>{{ libelleBlocage(blocage) }}</div>
                <div v-if="blocage.motif" class="small text-body-secondary">{{ blocage.motif }}</div>
              </div>
              <button
                type="button"
                class="btn btn-sm btn-outline-danger"
                :aria-label="`Supprimer le blocage ${libelleBlocage(blocage).toLowerCase()}`"
                @click="supprimerBlocage(blocage)"
              >Supprimer</button>
            </li>
          </ul>
          <h3 class="h6">Bloquer une période</h3>
          <IndisponibiliteForm @ajoute="blocageAjoute" />
        </section>

        <hr class="my-4">
        <RouterLink class="btn btn-outline-secondary" :to="{ name: 'profil' }">Retour à mon profil</RouterLink>
      </template>
    </div>
  </main>
</template>
