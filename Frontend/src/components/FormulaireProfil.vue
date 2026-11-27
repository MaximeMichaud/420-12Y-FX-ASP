<script setup>
import { reactive, ref, watch } from 'vue'
import ChampFormulaire from './ChampFormulaire.vue'
import { OBLIGATOIRE, estVide, courrielValide, telephoneValide, formaterTelephone } from '@/utils/validation'

const props = defineProps({
  utilisateur: { type: Object, required: true },
  entreprise: { type: Object, default: null },
  avecEntreprise: Boolean,
  erreursServeur: { type: Object, default: () => ({}) },
  enCours: Boolean,
})
const emit = defineEmits(['enregistrer'])

const champs = reactive({ prenom: '', nom: '', courriel: '' })
const fiche = reactive({ nom: '', adresse: '', telephone: '', description: '' })
const erreurs = ref({})

watch(
  () => [props.utilisateur, props.entreprise],
  () => {
    Object.assign(champs, { prenom: props.utilisateur.prenom, nom: props.utilisateur.nom, courriel: props.utilisateur.courriel })
    if (props.entreprise) {
      Object.assign(fiche, {
        nom: props.entreprise.nom,
        adresse: props.entreprise.adresse,
        telephone: formaterTelephone(props.entreprise.telephone),
        description: props.entreprise.description ?? '',
      })
    }
  },
  { immediate: true },
)
watch(() => props.erreursServeur, (valeur) => {
  erreurs.value = { ...valeur }
})

function valider() {
  const e = {}
  for (const champ of ['prenom', 'nom', 'courriel']) if (estVide(champs[champ])) e[champ] = OBLIGATOIRE
  if (!e.courriel && !courrielValide(champs.courriel)) e.courriel = 'Adresse courriel invalide.'
  if (props.avecEntreprise) {
    for (const champ of ['nom', 'adresse', 'telephone']) if (estVide(fiche[champ])) e[`entreprise.${champ}`] = OBLIGATOIRE
    if (!e['entreprise.telephone'] && !telephoneValide(fiche.telephone)) e['entreprise.telephone'] = 'Le téléphone doit contenir 10 chiffres.'
  }
  erreurs.value = e
  return Object.keys(e).length === 0
}

function enregistrer() {
  if (!valider()) return
  emit('enregistrer', props.avecEntreprise ? { ...champs, entreprise: { ...fiche } } : { ...champs })
}
</script>

<template>
  <form novalidate @submit.prevent="enregistrer">
    <fieldset class="mb-2">
      <legend class="h5 mb-3">Renseignements personnels</legend>
      <div class="row g-sm-3">
        <div class="col-sm-6">
          <ChampFormulaire id="profil-prenom" v-model="champs.prenom" label="Prénom" autocomplete="given-name" requis :erreur="erreurs.prenom" />
        </div>
        <div class="col-sm-6">
          <ChampFormulaire id="profil-nom" v-model="champs.nom" label="Nom" autocomplete="family-name" requis :erreur="erreurs.nom" />
        </div>
      </div>
      <ChampFormulaire id="profil-courriel" v-model="champs.courriel" label="Courriel" type="email" autocomplete="email" requis :erreur="erreurs.courriel" />
    </fieldset>

    <fieldset v-if="avecEntreprise" class="mb-2">
      <legend class="h5 mb-3">Entreprise</legend>
      <ChampFormulaire id="profil-entreprise-nom" v-model="fiche.nom" label="Nom de l’entreprise" autocomplete="organization" requis :erreur="erreurs['entreprise.nom']" />
      <ChampFormulaire id="profil-entreprise-adresse" v-model="fiche.adresse" label="Adresse" autocomplete="street-address" requis :erreur="erreurs['entreprise.adresse']" />
      <ChampFormulaire id="profil-entreprise-telephone" v-model="fiche.telephone" label="Téléphone" type="tel" autocomplete="tel" requis :erreur="erreurs['entreprise.telephone']" />
      <ChampFormulaire id="profil-entreprise-description" v-model="fiche.description" label="Description" multiligne :erreur="erreurs['entreprise.description']" />
    </fieldset>

    <button type="submit" class="btn btn-primary" :disabled="enCours">
      {{ enCours ? 'Enregistrement…' : 'Enregistrer' }}
    </button>
  </form>
</template>
