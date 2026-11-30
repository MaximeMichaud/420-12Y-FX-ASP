<script setup>
import { reactive, ref, watch } from 'vue'
import ChampFormulaire from './ChampFormulaire.vue'
import {
  OBLIGATOIRE, REGLE_MOT_DE_PASSE, estVide, courrielValide, erreurMotDePasse, telephoneValide,
} from '@/utils/validation'

const props = defineProps({
  avecEntreprise: Boolean,
  erreursServeur: { type: Object, default: () => ({}) },
  enCours: Boolean,
})
const emit = defineEmits(['soumettre'])

const champs = reactive({ prenom: '', nom: '', courriel: '', motDePasse: '', confirmation: '' })
const entreprise = reactive({ nom: '', adresse: '', telephone: '', description: '' })
const erreurs = ref({})

watch(() => props.erreursServeur, (valeur) => {
  erreurs.value = { ...valeur }
})

function validerEntreprise(e) {
  for (const champ of ['nom', 'adresse', 'telephone']) if (estVide(entreprise[champ])) e[`entreprise.${champ}`] = OBLIGATOIRE
  if (!e['entreprise.telephone'] && !telephoneValide(entreprise.telephone)) {
    e['entreprise.telephone'] = 'Le téléphone doit contenir 10 chiffres.'
  }
}

function valider() {
  const e = {}
  for (const champ of ['prenom', 'nom', 'courriel']) if (estVide(champs[champ])) e[champ] = OBLIGATOIRE
  if (!e.courriel && !courrielValide(champs.courriel)) e.courriel = 'Adresse courriel invalide.'
  const regle = estVide(champs.motDePasse) ? OBLIGATOIRE : erreurMotDePasse(champs.motDePasse)
  if (regle) e.motDePasse = regle
  if (estVide(champs.confirmation)) e.confirmation = OBLIGATOIRE
  else if (champs.confirmation !== champs.motDePasse) e.confirmation = 'La confirmation ne correspond pas au mot de passe.'
  if (props.avecEntreprise) validerEntreprise(e)
  erreurs.value = e
  return Object.keys(e).length === 0
}

function soumettre() {
  if (!valider()) return
  const compte = { prenom: champs.prenom, nom: champs.nom, courriel: champs.courriel, motDePasse: champs.motDePasse }
  emit('soumettre', props.avecEntreprise ? { ...compte, entreprise: { ...entreprise } } : compte)
}
</script>

<template>
  <form novalidate @submit.prevent="soumettre">
    <fieldset class="mb-2">
      <legend class="h5 mb-3">{{ avecEntreprise ? 'Responsable du compte' : 'Vos renseignements' }}</legend>
      <div class="row g-sm-3">
        <div class="col-sm-6">
          <ChampFormulaire id="prenom" v-model="champs.prenom" label="Prénom" autocomplete="given-name" requis :erreur="erreurs.prenom" />
        </div>
        <div class="col-sm-6">
          <ChampFormulaire id="nom" v-model="champs.nom" label="Nom" autocomplete="family-name" requis :erreur="erreurs.nom" />
        </div>
      </div>
      <ChampFormulaire id="courriel" v-model="champs.courriel" label="Courriel" type="email" autocomplete="email" requis :erreur="erreurs.courriel" />
      <ChampFormulaire
        id="mot-de-passe"
        v-model="champs.motDePasse"
        label="Mot de passe"
        type="password"
        autocomplete="new-password"
        requis
        :aide="REGLE_MOT_DE_PASSE"
        :erreur="erreurs.motDePasse"
      />
      <ChampFormulaire
        id="confirmation"
        v-model="champs.confirmation"
        label="Confirmer le mot de passe"
        type="password"
        autocomplete="new-password"
        requis
        :erreur="erreurs.confirmation"
      />
    </fieldset>

    <fieldset v-if="avecEntreprise" class="mb-2">
      <legend class="h5 mb-3">Votre entreprise</legend>
      <ChampFormulaire id="entreprise-nom" v-model="entreprise.nom" label="Nom de l’entreprise" autocomplete="organization" requis :erreur="erreurs['entreprise.nom']" />
      <ChampFormulaire id="entreprise-adresse" v-model="entreprise.adresse" label="Adresse" autocomplete="on" requis :erreur="erreurs['entreprise.adresse']" />
      <ChampFormulaire
        id="entreprise-telephone"
        v-model="entreprise.telephone"
        label="Téléphone"
        type="tel"
        autocomplete="tel"
        requis
        aide="10 chiffres, par exemple 418 555-0101."
        :erreur="erreurs['entreprise.telephone']"
      />
      <ChampFormulaire id="entreprise-description" v-model="entreprise.description" label="Description" multiligne :erreur="erreurs['entreprise.description']" />
    </fieldset>

    <button type="submit" class="btn btn-primary w-100" :disabled="enCours">
      {{ enCours ? 'Création en cours…' : 'Créer mon compte' }}
    </button>
  </form>
</template>
