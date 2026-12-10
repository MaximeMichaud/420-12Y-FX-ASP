<script setup>
import { onMounted, reactive, ref } from 'vue'
import KpiCard from '@/components/KpiCard.vue'
import NoteMoyenne from '@/components/NoteMoyenne.vue'
import { useIndicateursStore } from '@/stores/indicateurs'
import { lireErreur } from '@/utils/erreurs'
import { jourIso } from '@/utils/horaires'
import { formaterPrix } from '@/utils/validation'

const indicateurs = useIndicateursStore()
// Par défaut, l’année en cours : du 1er janvier au 31 décembre. L’entreprise choisit ensuite sa période.
const annee = new Date().getFullYear()
const periode = reactive({ du: jourIso(new Date(annee, 0, 1)), au: jourIso(new Date(annee, 11, 31)) })
const chargement = ref(true)
const message = ref('')
const erreurs = ref({})

// 0,2 devient « 20 % ».
const POURCENTAGE = new Intl.NumberFormat('fr-CA', { style: 'percent', maximumFractionDigits: 1 })

async function charger() {
  message.value = ''
  erreurs.value = {}
  chargement.value = true
  try {
    await indicateurs.charger(periode.du, periode.au)
  } catch (erreur) {
    // 422 : l’erreur de chaque date s’affiche sous son champ.
    const resultat = lireErreur(erreur)
    message.value = resultat.message
    erreurs.value = resultat.erreurs
  } finally {
    chargement.value = false
  }
}

onMounted(charger)
</script>

<template>
  <main class="container py-5">
    <h1 class="h3 mb-3">Tableau de bord</h1>
    <form class="row g-2 align-items-end mb-4" novalidate @submit.prevent="charger">
      <div v-for="champ in [{ cle: 'du', label: 'Du' }, { cle: 'au', label: 'Au' }]" :key="champ.cle" class="col-sm-4 col-lg-3">
        <label :for="`periode-${champ.cle}`" class="form-label">{{ champ.label }}</label>
        <input
          :id="`periode-${champ.cle}`"
          v-model="periode[champ.cle]"
          type="date"
          class="form-control"
          :class="{ 'is-invalid': erreurs[champ.cle] }"
          required
          :aria-invalid="erreurs[champ.cle] ? 'true' : undefined"
          :aria-describedby="erreurs[champ.cle] ? `periode-${champ.cle}-erreur` : undefined"
        >
        <div v-if="erreurs[champ.cle]" :id="`periode-${champ.cle}-erreur`" class="invalid-feedback">{{ erreurs[champ.cle] }}</div>
      </div>
      <div class="col-sm-4 col-lg-2 d-grid">
        <button type="submit" class="btn btn-primary">Afficher</button>
      </div>
    </form>

    <div v-if="message" class="alert alert-danger" role="alert">{{ message }}</div>
    <p v-else-if="chargement" class="text-body-secondary" role="status">Chargement…</p>
    <template v-else>
      <section aria-labelledby="titre-periode">
        <h2 id="titre-periode" class="h5">Rendez-vous de la période</h2>
        <div class="row row-cols-2 row-cols-lg-3 g-3">
          <div class="col"><KpiCard titre="Rendez-vous" :valeur="indicateurs.donnees.total" aide="Tous les statuts" /></div>
          <div class="col"><KpiCard titre="Prestations terminées" :valeur="indicateurs.donnees.parStatut.termine" /></div>
          <div class="col">
            <KpiCard titre="Revenus estimés" :valeur="formaterPrix(indicateurs.donnees.revenusEstimes)" aide="Prix des prestations terminées" />
          </div>
          <div class="col"><KpiCard titre="Rendez-vous à venir" :valeur="indicateurs.donnees.parStatut.confirme" aide="Confirmés" /></div>
          <div class="col"><KpiCard titre="Rendez-vous annulés" :valeur="indicateurs.donnees.parStatut.annule" /></div>
          <div class="col">
            <KpiCard titre="Taux d’annulation" :valeur="POURCENTAGE.format(indicateurs.donnees.tauxAnnulation)" aide="Annulés ÷ rendez-vous" />
          </div>
        </div>
      </section>

      <section class="mt-4" aria-labelledby="titre-notes">
        <h2 id="titre-notes" class="h5">Note moyenne par service</h2>
        <p class="small text-body-secondary">Calculée sur tous les avis affichés aux clients, quelle que soit la période.</p>
        <p v-if="!indicateurs.donnees.notes.length" class="text-body-secondary">Aucun service publié pour l’instant.</p>
        <ul v-else class="list-group">
          <li v-for="service in indicateurs.donnees.notes" :key="service.id" class="list-group-item d-flex flex-wrap justify-content-between gap-2">
            <span>{{ service.nom }}</span>
            <NoteMoyenne :moyenne="service.moyenne" :nombre="service.nombre" />
          </li>
        </ul>
      </section>
    </template>
  </main>
</template>
