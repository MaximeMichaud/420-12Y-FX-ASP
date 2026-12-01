<script setup>
import { reactive, ref, watch } from 'vue'
import ChampFormulaire from './ChampFormulaire.vue'
import { OBLIGATOIRE, REGLE_MOT_DE_PASSE, estVide, erreurMotDePasse } from '@/utils/validation'

const props = defineProps({
  // Le formulaire de réinitialisation de l’admin n’a pas de champ « mot de passe actuel ».
  avecActuel: { type: Boolean, default: true },
  prefixe: { type: String, default: 'mdp' },
  libelleBouton: { type: String, default: 'Changer le mot de passe' },
  erreursServeur: { type: Object, default: () => ({}) },
  enCours: Boolean,
})
const emit = defineEmits(['soumettre'])

const champs = reactive({ motDePasseActuel: '', nouveauMotDePasse: '', confirmation: '' })
const erreurs = ref({})

watch(() => props.erreursServeur, (valeur) => {
  erreurs.value = { ...valeur }
})

function valider() {
  const e = {}
  if (props.avecActuel && estVide(champs.motDePasseActuel)) e.motDePasseActuel = OBLIGATOIRE
  const regle = estVide(champs.nouveauMotDePasse) ? OBLIGATOIRE : erreurMotDePasse(champs.nouveauMotDePasse)
  if (regle) e.nouveauMotDePasse = regle
  if (estVide(champs.confirmation)) e.confirmation = OBLIGATOIRE
  else if (champs.confirmation !== champs.nouveauMotDePasse) e.confirmation = 'La confirmation ne correspond pas au nouveau mot de passe.'
  erreurs.value = e
  return Object.keys(e).length === 0
}

function soumettre() {
  if (!valider()) return
  const donnees = { nouveauMotDePasse: champs.nouveauMotDePasse }
  if (props.avecActuel) donnees.motDePasseActuel = champs.motDePasseActuel
  emit('soumettre', donnees)
}

function vider() {
  Object.assign(champs, { motDePasseActuel: '', nouveauMotDePasse: '', confirmation: '' })
  erreurs.value = {}
}

defineExpose({ vider })
</script>

<template>
  <form novalidate @submit.prevent="soumettre">
    <ChampFormulaire
      v-if="avecActuel"
      :id="`${prefixe}-actuel`"
      v-model="champs.motDePasseActuel"
      label="Mot de passe actuel"
      type="password"
      autocomplete="current-password"
      requis
      :erreur="erreurs.motDePasseActuel"
    />
    <ChampFormulaire
      :id="`${prefixe}-nouveau`"
      v-model="champs.nouveauMotDePasse"
      :label="avecActuel ? 'Nouveau mot de passe' : 'Mot de passe temporaire'"
      type="password"
      autocomplete="new-password"
      requis
      :aide="REGLE_MOT_DE_PASSE"
      :erreur="erreurs.nouveauMotDePasse"
    />
    <ChampFormulaire
      :id="`${prefixe}-confirmation`"
      v-model="champs.confirmation"
      label="Confirmer le mot de passe"
      type="password"
      autocomplete="new-password"
      requis
      :erreur="erreurs.confirmation"
    />
    <button type="submit" class="btn btn-primary" :disabled="enCours">{{ enCours ? 'Enregistrement…' : libelleBouton }}</button>
  </form>
</template>
