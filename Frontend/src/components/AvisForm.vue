<script setup>
import { reactive, ref } from 'vue'
import ChampFormulaire from './ChampFormulaire.vue'
import { useAvisStore } from '@/stores/avis'
import { lireErreur } from '@/utils/erreurs'
import { formaterJour } from '@/utils/horaires'

const props = defineProps({ rendezVous: { type: Object, required: true } })
const emit = defineEmits(['enregistre', 'retour'])
const avisStore = useAvisStore()

// Mode édition : si le rendez-vous a déjà un avis, le formulaire part de sa note et de son commentaire.
const existant = props.rendezVous.avis
const avis = reactive({ note: existant?.note ?? '', commentaire: existant?.commentaire ?? '' })
const erreurs = ref({})
const message = ref('')
const enCours = ref(false)

async function enregistrer() {
  message.value = ''
  erreurs.value = avis.note ? {} : { note: 'Choisissez une note de 1 à 5.' }
  if (!avis.note) return
  enCours.value = true
  try {
    if (existant) await avisStore.modifier(existant.id, avis)
    else await avisStore.creer(props.rendezVous.id, avis)
    emit('enregistre')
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
  <section class="carte-formulaire" aria-labelledby="titre-avis">
    <h2 id="titre-avis" class="h5">{{ existant ? 'Modifier mon avis' : 'Donner mon avis' }}</h2>
    <p class="text-body-secondary">
      « {{ rendezVous.service.nom }} » chez {{ rendezVous.service.entreprise.nom }}, {{ formaterJour(rendezVous.debut) }}.
    </p>
    <form novalidate @submit.prevent="enregistrer">
      <div v-if="message" class="alert alert-danger" role="alert">{{ message }}</div>
      <div class="mb-3">
        <label for="avis-note" class="form-label">Note<span class="text-danger" aria-hidden="true"> *</span></label>
        <select
          id="avis-note"
          v-model="avis.note"
          class="form-select"
          :class="{ 'is-invalid': erreurs.note }"
          required
          :aria-invalid="erreurs.note ? 'true' : undefined"
          :aria-describedby="erreurs.note ? 'avis-note-erreur' : undefined"
        >
          <option value="" disabled>Choisir une note</option>
          <!-- v-for sur un nombre : n vaut 1, 2, 3, 4 puis 5. -->
          <option v-for="n in 5" :key="n" :value="n">{{ n }} / 5</option>
        </select>
        <div v-if="erreurs.note" id="avis-note-erreur" class="invalid-feedback">{{ erreurs.note }}</div>
      </div>
      <ChampFormulaire
        id="avis-commentaire"
        v-model="avis.commentaire"
        label="Commentaire"
        aide="Facultatif, 1000 caractères au maximum."
        multiligne
        :erreur="erreurs.commentaire"
      />
      <div class="d-flex flex-wrap gap-2">
        <button type="submit" class="btn btn-primary" :disabled="enCours">{{ enCours ? 'Envoi…' : 'Enregistrer' }}</button>
        <button type="button" class="btn btn-outline-secondary" @click="emit('retour')">Retour</button>
      </div>
    </form>
  </section>
</template>
