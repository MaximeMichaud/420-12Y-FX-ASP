<script setup>
import { reactive, ref } from 'vue'
import ChampFormulaire from './ChampFormulaire.vue'
import { useDisponibilitesStore } from '@/stores/disponibilites'
import { lireErreur } from '@/utils/erreurs'
import { OBLIGATOIRE } from '@/utils/validation'

const emit = defineEmits(['ajoute'])
const disponibilites = useDisponibilitesStore()

// datetime-local donne l’heure locale, par exemple « 2026-12-21T09:00 ».
const blocage = reactive({ debut: '', fin: '', motif: '' })
const erreurs = ref({})
const message = ref('')
const enCours = ref(false)

function valider() {
  const e = {}
  if (!blocage.debut) e.debut = OBLIGATOIRE
  if (!blocage.fin) e.fin = OBLIGATOIRE
  if (!e.debut && !e.fin && new Date(blocage.fin) <= new Date(blocage.debut)) e.fin = 'La fin doit être après le début.'
  erreurs.value = e
  return Object.keys(e).length === 0
}

async function ajouter() {
  message.value = ''
  if (!valider()) return
  enCours.value = true
  try {
    // toISOString convertit l’heure locale en UTC, le format que l’API enregistre.
    const cree = await disponibilites.ajouterBlocage({
      debut: new Date(blocage.debut).toISOString(),
      fin: new Date(blocage.fin).toISOString(),
      motif: blocage.motif,
    })
    emit('ajoute', cree.rendezVousAnnules)
    Object.assign(blocage, { debut: '', fin: '', motif: '' })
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
  <form novalidate @submit.prevent="ajouter">
    <div v-if="message" class="alert alert-danger" role="alert">{{ message }}</div>
    <div class="row g-2">
      <div v-for="champ in [{ cle: 'debut', label: 'Du' }, { cle: 'fin', label: 'Au' }]" :key="champ.cle" class="col-sm-6 mb-3">
        <label :for="`blocage-${champ.cle}`" class="form-label">{{ champ.label }}<span class="text-danger" aria-hidden="true"> *</span></label>
        <input
          :id="`blocage-${champ.cle}`"
          v-model="blocage[champ.cle]"
          type="datetime-local"
          step="900"
          class="form-control"
          :class="{ 'is-invalid': erreurs[champ.cle] }"
          required
          :aria-invalid="erreurs[champ.cle] ? 'true' : undefined"
          :aria-describedby="erreurs[champ.cle] ? `blocage-${champ.cle}-erreur` : undefined"
        >
        <div v-if="erreurs[champ.cle]" :id="`blocage-${champ.cle}-erreur`" class="invalid-feedback">{{ erreurs[champ.cle] }}</div>
      </div>
    </div>
    <ChampFormulaire
      id="blocage-motif"
      v-model="blocage.motif"
      label="Motif"
      aide="Facultatif, par exemple « Vacances des Fêtes »."
      :erreur="erreurs.motif"
    />
    <p class="form-text">Les rendez-vous déjà pris pendant cette période seront annulés.</p>
    <button type="submit" class="btn btn-primary" :disabled="enCours">{{ enCours ? 'Envoi…' : 'Bloquer cette période' }}</button>
  </form>
</template>
