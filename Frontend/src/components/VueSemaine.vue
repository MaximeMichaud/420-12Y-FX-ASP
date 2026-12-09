<script setup>
import { computed } from 'vue'
import { useCalendrierStore } from '@/stores/calendrier'
import { formaterDateHeure, formaterHeure, formaterJour, heureDe } from '@/utils/horaires'
import { COULEURS_STATUT, STATUTS } from '@/utils/libelles'

// jours : les sept dates de la semaine, du lundi au dimanche.
const props = defineProps({ jours: { type: Array, required: true } })
const emit = defineEmits(['confirmer', 'annuler'])
const calendrier = useCalendrierStore()

// Pour chaque jour : ses heures d’ouverture, ses blocages et ses rendez-vous, que l’API trie déjà par heure.
const semaine = computed(() =>
  props.jours.map((jour) => ({
    jour,
    plages: calendrier.plages.filter((plage) => plage.jourSemaine === jour.getDay()),
    blocages: calendrier.blocagesDu(jour),
    rendezVous: calendrier.rendezVousDu(jour),
  })),
)

// « Ouvert de 8 h à 12 h et de 13 h à 17 h », ou « Fermé » sans plage ce jour-là.
function heuresOuverture(plages) {
  if (!plages.length) return 'Fermé'
  return `Ouvert ${plages.map((plage) => `de ${formaterHeure(plage.heureDebut)} à ${formaterHeure(plage.heureFin)}`).join(' et ')}`
}

// L’entreprise confirme ou annule seulement un rendez-vous en attente qui n’a pas commencé ; l’API le revérifie.
const enAttente = (rdv) => rdv.statut === 'en_attente' && new Date(rdv.debut) > new Date()
</script>

<template>
  <div class="row row-cols-1 row-cols-md-2 row-cols-xl-4 g-3">
    <div v-for="{ jour, plages, blocages, rendezVous } in semaine" :key="jour.getTime()" class="col">
      <section class="card h-100">
        <div class="card-body">
          <h3 class="h6 jour-creneaux mb-1">{{ formaterJour(jour) }}</h3>
          <p class="small text-body-secondary mb-2">{{ heuresOuverture(plages) }}</p>
          <p v-for="blocage in blocages" :key="blocage.id" class="small mb-2">
            <span class="badge text-bg-dark">Bloqué</span>
            du {{ formaterDateHeure(blocage.debut) }} au {{ formaterDateHeure(blocage.fin) }}
            <template v-if="blocage.motif"> · {{ blocage.motif }}</template>
          </p>
          <p v-if="!rendezVous.length" class="small text-body-secondary mb-0">Aucun rendez-vous.</p>
          <ul v-else class="list-group list-group-flush">
            <li v-for="rdv in rendezVous" :key="rdv.id" class="list-group-item px-0">
              <div class="d-flex flex-wrap align-items-center justify-content-between gap-1">
                <span class="fw-semibold">{{ heureDe(rdv.debut) }} à {{ heureDe(rdv.fin) }}</span>
                <span class="badge" :class="`text-bg-${COULEURS_STATUT[rdv.statut]}`">{{ STATUTS[rdv.statut] }}</span>
              </div>
              <div>{{ rdv.service.nom }}</div>
              <div class="small text-body-secondary">{{ rdv.client.prenom }} {{ rdv.client.nom }}</div>
              <div v-if="enAttente(rdv)" class="d-flex flex-wrap gap-1 mt-2">
                <button
                  type="button"
                  class="btn btn-sm btn-primary"
                  :aria-label="`Confirmer le rendez-vous de ${heureDe(rdv.debut)}, ${rdv.service.nom}`"
                  @click="emit('confirmer', rdv)"
                >Confirmer</button>
                <button
                  type="button"
                  class="btn btn-sm btn-outline-danger"
                  :aria-label="`Annuler le rendez-vous de ${heureDe(rdv.debut)}, ${rdv.service.nom}`"
                  @click="emit('annuler', rdv)"
                >Annuler</button>
              </div>
            </li>
          </ul>
        </div>
      </section>
    </div>
  </div>
</template>
