<script setup>
import { ref } from 'vue'
import { useRendezVousStore } from '@/stores/rendezVous'
import { lireErreur } from '@/utils/erreurs'
import { formaterJour, heureDe } from '@/utils/horaires'
import { formaterPrix } from '@/utils/validation'

const props = defineProps({
  entreprise: { type: String, required: true },
  service: { type: Object, required: true },
  creneau: { type: Object, required: true },
})
const emit = defineEmits(['reserve', 'retour'])
const rendezVous = useRendezVousStore()
const enCours = ref(false)
const message = ref('')

async function confirmer() {
  message.value = ''
  enCours.value = true
  try {
    emit('reserve', await rendezVous.reserver(props.service.id, props.creneau.debut))
  } catch (erreur) {
    // 409 : créneau pris par un autre client ou bloqué par l’entreprise ; 422 : la raison est dans erreurs.debut, par exemple le délai.
    const resultat = lireErreur(erreur)
    message.value = resultat.erreurs.debut ?? resultat.message
  } finally {
    enCours.value = false
  }
}
</script>

<template>
  <section class="card" aria-labelledby="titre-reservation">
    <div class="card-body">
      <h2 id="titre-reservation" class="h5">Confirmer le rendez-vous</h2>
      <dl class="row mb-2">
        <dt class="col-sm-3">Entreprise</dt>
        <dd class="col-sm-9">{{ entreprise }}</dd>
        <dt class="col-sm-3">Service</dt>
        <dd class="col-sm-9">{{ service.nom }}</dd>
        <dt class="col-sm-3">Date</dt>
        <dd class="col-sm-9 jour-creneaux">{{ formaterJour(creneau.debut) }}</dd>
        <dt class="col-sm-3">Heure</dt>
        <dd class="col-sm-9">{{ heureDe(creneau.debut) }} à {{ heureDe(creneau.fin) }}</dd>
        <dt class="col-sm-3">Prix</dt>
        <dd class="col-sm-9">{{ formaterPrix(service.prix) }}</dd>
      </dl>
      <p class="small text-body-secondary">Le rendez-vous est confirmé dès la réservation. Vous pouvez l’annuler ensuite dans « Mes rendez-vous ».</p>
      <div v-if="message" class="alert alert-danger" role="alert">{{ message }}</div>
      <div class="d-flex flex-wrap gap-2">
        <button type="button" class="btn btn-primary" :disabled="enCours" @click="confirmer">{{ enCours ? 'Envoi…' : 'Réserver' }}</button>
        <button type="button" class="btn btn-outline-secondary" @click="emit('retour')">Choisir un autre créneau</button>
      </div>
    </div>
  </section>
</template>
