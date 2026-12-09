<script setup>
import { computed, ref, watch } from 'vue'
import ModaleConfirmation from '@/components/ModaleConfirmation.vue'
import VueMois from '@/components/VueMois.vue'
import VueSemaine from '@/components/VueSemaine.vue'
import { useCalendrierStore } from '@/stores/calendrier'
import { useRendezVousStore } from '@/stores/rendezVous'
import { lireErreur } from '@/utils/erreurs'
import { formaterJour, heureDe, jourIso } from '@/utils/horaires'

const MODES = [
  { cle: 'semaine', libelle: 'Semaine' },
  { cle: 'mois', libelle: 'Mois' },
]
const JOUR_MOIS = new Intl.DateTimeFormat('fr-CA', { day: 'numeric', month: 'long' })
const JOUR_MOIS_ANNEE = new Intl.DateTimeFormat('fr-CA', { day: 'numeric', month: 'long', year: 'numeric' })
const MOIS_ANNEE = new Intl.DateTimeFormat('fr-CA', { month: 'long', year: 'numeric' })

const calendrier = useCalendrierStore()
const rendezVous = useRendezVousStore()
const mode = ref('semaine')
// Un jour de la période affichée : aujourd’hui au départ.
const reference = ref(new Date())
const chargement = ref(true)
const message = ref('')
const succes = ref('')

const modale = ref(null)
const cible = ref(null)
const annulationEnCours = ref(false)

// La période affichée découle du mode et de la date de référence : son mois, du 1er au dernier jour, ou sa semaine, du lundi au dimanche.
const periode = computed(() => {
  const date = reference.value
  if (mode.value === 'mois') {
    // Le jour 0 du mois suivant est le dernier jour de ce mois.
    return { debut: new Date(date.getFullYear(), date.getMonth(), 1), fin: new Date(date.getFullYear(), date.getMonth() + 1, 0) }
  }
  // getDay() donne 0 pour dimanche ; (getDay() + 6) % 7 est le nombre de jours écoulés depuis lundi.
  const lundi = new Date(date.getFullYear(), date.getMonth(), date.getDate() - ((date.getDay() + 6) % 7))
  return { debut: lundi, fin: new Date(lundi.getFullYear(), lundi.getMonth(), lundi.getDate() + 6) }
})

// Une date par jour de la période, à minuit : les deux vues la reçoivent.
const jours = computed(() => {
  const liste = []
  for (const jour = new Date(periode.value.debut); jour <= periode.value.fin; jour.setDate(jour.getDate() + 1)) {
    liste.push(new Date(jour))
  }
  return liste
})

const libelle = computed(() =>
  mode.value === 'mois'
    ? MOIS_ANNEE.format(reference.value)
    : `Semaine du ${JOUR_MOIS.format(periode.value.debut)} au ${JOUR_MOIS_ANNEE.format(periode.value.fin)}`,
)

async function charger() {
  try {
    await calendrier.charger(jourIso(periode.value.debut), jourIso(periode.value.fin))
  } catch (erreur) {
    message.value = lireErreur(erreur).message
  } finally {
    chargement.value = false
  }
}

// Changer de vue ou de période recharge les données ; immediate fait le premier chargement.
watch(
  periode,
  () => {
    message.value = ''
    succes.value = ''
    charger()
  },
  { immediate: true },
)

// Recule ou avance d’une semaine ou d’un mois : sens vaut -1 ou 1.
function deplacer(sens) {
  const date = reference.value
  reference.value =
    mode.value === 'mois'
      ? new Date(date.getFullYear(), date.getMonth() + sens, 1)
      : new Date(date.getFullYear(), date.getMonth(), date.getDate() + sens * 7)
}

// Un jour choisi dans le mois ouvre sa semaine.
function ouvrirJour(jour) {
  reference.value = jour
  mode.value = 'semaine'
}

const decrire = (rdv) => `${rdv.service.nom}, ${formaterJour(rdv.debut)} à ${heureDe(rdv.debut)}`

// Après l’action, le calendrier est relu : le badge du rendez-vous change. Une erreur 409 de l’API s’affiche en haut.
async function confirmer(rdv) {
  message.value = ''
  succes.value = ''
  try {
    await rendezVous.confirmer(rdv.id)
    succes.value = `Rendez-vous confirmé : ${decrire(rdv)}.`
  } catch (erreur) {
    message.value = lireErreur(erreur).message
  }
  await charger()
}

function demanderAnnulation(rdv) {
  cible.value = rdv
  modale.value.ouvrir()
}

async function annuler() {
  message.value = ''
  succes.value = ''
  annulationEnCours.value = true
  try {
    await rendezVous.annuler(cible.value.id)
    succes.value = `Rendez-vous annulé : ${decrire(cible.value)}.`
  } catch (erreur) {
    message.value = lireErreur(erreur).message
  } finally {
    annulationEnCours.value = false
  }
  modale.value.fermer()
  await charger()
}
</script>

<template>
  <main class="container py-5">
    <h1 class="h3 mb-3">Mon calendrier</h1>
    <div class="d-flex flex-wrap gap-2 mb-3">
      <div class="btn-group" role="group" aria-label="Vue du calendrier">
        <button
          v-for="choix in MODES"
          :key="choix.cle"
          type="button"
          class="btn"
          :class="mode === choix.cle ? 'btn-primary' : 'btn-outline-primary'"
          :aria-pressed="mode === choix.cle"
          @click="mode = choix.cle"
        >{{ choix.libelle }}</button>
      </div>
      <div class="btn-group" role="group" aria-label="Changer de période">
        <button type="button" class="btn btn-outline-secondary" @click="deplacer(-1)">Précédent</button>
        <button type="button" class="btn btn-outline-secondary" @click="reference = new Date()">Aujourd’hui</button>
        <button type="button" class="btn btn-outline-secondary" @click="deplacer(1)">Suivant</button>
      </div>
    </div>
    <h2 class="h5 jour-creneaux mb-3" aria-live="polite">{{ libelle }}</h2>
    <div v-if="succes" class="alert alert-success" role="status">{{ succes }}</div>
    <div v-if="message" class="alert alert-danger" role="alert">{{ message }}</div>
    <p v-if="chargement" class="text-body-secondary" role="status">Chargement…</p>
    <VueMois v-else-if="mode === 'mois'" :jours="jours" @choisir="ouvrirJour" />
    <VueSemaine v-else :jours="jours" @confirmer="confirmer" @annuler="demanderAnnulation" />

    <ModaleConfirmation
      ref="modale"
      titre="Annuler ce rendez-vous ?"
      libelle-confirmer="Annuler le rendez-vous"
      libelle-fermer="Retour"
      :en-cours="annulationEnCours"
      @confirmer="annuler"
    >
      <p>{{ cible.client.prenom }} {{ cible.client.nom }} : {{ decrire(cible) }}.</p>
      <p class="mb-0">Le créneau redevient libre. Un rendez-vous annulé ne peut pas être rétabli.</p>
    </ModaleConfirmation>
  </main>
</template>
