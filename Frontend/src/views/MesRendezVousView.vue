<script setup>
import { computed, onMounted, ref } from 'vue'
import AvisForm from '@/components/AvisForm.vue'
import ModaleConfirmation from '@/components/ModaleConfirmation.vue'
import RendezVousCard from '@/components/RendezVousCard.vue'
import { useAuthStore } from '@/stores/auth'
import { useRendezVousStore } from '@/stores/rendezVous'
import { lireErreur } from '@/utils/erreurs'
import { formaterJour, heureDe } from '@/utils/horaires'

const PERIODES = [
  { cle: 'avenir', libelle: 'À venir' },
  { cle: 'passe', libelle: 'Passés' },
]

// La même page sert au client et à l’entreprise : l’API renvoie les rendez-vous du compte connecté.
const auth = useAuthStore()
const estClient = computed(() => auth.role === 'client')
const rendezVous = useRendezVousStore()
const periode = ref('avenir')
const chargement = ref(true)
const message = ref('')
const succes = ref('')

const modale = ref(null)
const cible = ref(null)
const erreurAnnulation = ref('')
const annulationEnCours = ref(false)
// Le rendez-vous terminé que le client évalue : le formulaire d’avis remplace alors la liste.
const aEvaluer = ref(null)

async function charger() {
  message.value = ''
  chargement.value = true
  try {
    await rendezVous.chargerMiens(periode.value)
  } catch (erreur) {
    message.value = lireErreur(erreur).message
  } finally {
    chargement.value = false
  }
}

function changerPeriode(cle) {
  succes.value = ''
  aEvaluer.value = null
  periode.value = cle
  charger()
}

function evaluer(choisi) {
  succes.value = ''
  aEvaluer.value = choisi
}

// La liste est relue : la carte du rendez-vous montre la nouvelle note.
async function avisEnregistre() {
  const nom = aEvaluer.value.service.nom
  aEvaluer.value = null
  await charger()
  succes.value = `Votre avis sur « ${nom} » est enregistré.`
}

function demanderAnnulation(choisi) {
  succes.value = ''
  cible.value = choisi
  erreurAnnulation.value = ''
  modale.value.ouvrir()
}

// L’API refuse au client un délai d’annulation dépassé (422) et un rendez-vous commencé ou terminé (409). L’entreprise peut toujours annuler.
async function annuler() {
  annulationEnCours.value = true
  try {
    await rendezVous.annuler(cible.value.id)
    modale.value.fermer()
    await charger()
    succes.value = `Le rendez-vous « ${cible.value.service.nom} » est annulé.`
  } catch (erreur) {
    erreurAnnulation.value = lireErreur(erreur).message
  } finally {
    annulationEnCours.value = false
  }
}

onMounted(charger)
</script>

<template>
  <main class="container py-5">
    <h1 class="h3 mb-3">Mes rendez-vous</h1>
    <div class="d-flex flex-wrap align-items-center gap-2 mb-3">
      <button
        v-for="{ cle, libelle } in PERIODES"
        :key="cle"
        type="button"
        class="btn btn-sm"
        :class="cle === periode ? 'btn-primary' : 'btn-outline-primary'"
        :aria-pressed="cle === periode"
        @click="changerPeriode(cle)"
      >{{ libelle }}</button>
      <RouterLink v-if="!estClient" :to="{ name: 'calendrier' }" class="ms-auto">Voir le calendrier</RouterLink>
    </div>
    <div v-if="succes" class="alert alert-success" role="status">{{ succes }}</div>
    <div v-if="message" class="alert alert-danger" role="alert">{{ message }}</div>
    <AvisForm v-else-if="aEvaluer" :rendez-vous="aEvaluer" @enregistre="avisEnregistre" @retour="aEvaluer = null" />
    <p v-else-if="chargement" class="text-body-secondary" role="status">Chargement…</p>
    <p v-else-if="!rendezVous.miens.length" class="text-body-secondary">
      {{ periode === 'avenir' ? 'Aucun rendez-vous à venir.' : 'Aucun rendez-vous passé.' }}
    </p>
    <div v-else class="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-3">
      <div v-for="unRendezVous in rendezVous.miens" :key="unRendezVous.id" class="col">
        <RendezVousCard :rendez-vous="unRendezVous" @annuler="demanderAnnulation" @evaluer="evaluer" />
      </div>
    </div>

    <ModaleConfirmation
      ref="modale"
      titre="Annuler ce rendez-vous ?"
      libelle-confirmer="Annuler le rendez-vous"
      libelle-fermer="Retour"
      :en-cours="annulationEnCours"
      @confirmer="annuler"
    >
      <p>
        « {{ cible.service.nom }} »
        {{ estClient ? `chez ${cible.service.entreprise.nom}` : `avec ${cible.client.prenom} ${cible.client.nom}` }},
        {{ formaterJour(cible.debut) }} à {{ heureDe(cible.debut) }}.
      </p>
      <p v-if="cible.statut === 'termine'" class="mb-0">Le client n’est pas venu ? Une fois annulé, ce rendez-vous ne compte plus dans vos revenus estimés.</p>
      <p v-else class="mb-0">Le créneau redevient libre.{{ estClient ? ' Pour changer d’heure, annulez puis réservez à nouveau.' : '' }}</p>
      <div v-if="erreurAnnulation" class="alert alert-danger mt-3 mb-0" role="alert">{{ erreurAnnulation }}</div>
    </ModaleConfirmation>
  </main>
</template>
