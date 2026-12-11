<script setup>
import { reactive, ref, watch } from 'vue'
import ChampFormulaire from './ChampFormulaire.vue'
import { OBLIGATOIRE, estVide, courrielValide, telephoneValide, formaterTelephone } from '@/utils/validation'

// La section affichée dépend de la fiche reçue : client, entreprise, ou aucune pour un admin.
const props = defineProps({
  utilisateur: { type: Object, required: true },
  client: { type: Object, default: null },
  entreprise: { type: Object, default: null },
  erreursServeur: { type: Object, default: () => ({}) },
  enCours: Boolean,
})
const emit = defineEmits(['enregistrer'])

const courriel = ref('')
const ficheClient = reactive({ prenom: '', nom: '', telephone: '', adresse: '' })
const ficheEntreprise = reactive({ nom: '', adresse: '', telephone: '', siteWeb: '', description: '', delaiReservation: 240, delaiAnnulation: 120 })
// Délais en minutes, comme dans l’API. Les mêmes pour tous les services : l’entreprise les règle une seule fois.
const DELAIS = [
  { cle: 'delaiReservation', label: 'Délai de réservation', aide: 'Préavis minimal pour réserver (240 min = 4 h).' },
  { cle: 'delaiAnnulation', label: 'Délai d’annulation', aide: 'Préavis minimal du client pour annuler (120 min = 2 h).' },
]
const erreurs = ref({})

watch(
  () => [props.utilisateur, props.client, props.entreprise],
  () => {
    courriel.value = props.utilisateur.courriel
    if (props.client) {
      Object.assign(ficheClient, {
        prenom: props.client.prenom,
        nom: props.client.nom,
        telephone: formaterTelephone(props.client.telephone) ?? '',
        adresse: props.client.adresse ?? '',
      })
    }
    if (props.entreprise) {
      Object.assign(ficheEntreprise, {
        nom: props.entreprise.nom,
        adresse: props.entreprise.adresse,
        telephone: formaterTelephone(props.entreprise.telephone),
        siteWeb: props.entreprise.siteWeb ?? '',
        description: props.entreprise.description ?? '',
        delaiReservation: props.entreprise.delaiReservation,
        delaiAnnulation: props.entreprise.delaiAnnulation,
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
  if (estVide(courriel.value)) e.courriel = OBLIGATOIRE
  else if (!courrielValide(courriel.value)) e.courriel = 'Adresse courriel invalide.'
  if (props.client) {
    for (const champ of ['prenom', 'nom']) if (estVide(ficheClient[champ])) e[`client.${champ}`] = OBLIGATOIRE
    if (!estVide(ficheClient.telephone) && !telephoneValide(ficheClient.telephone)) e['client.telephone'] = 'Le téléphone doit contenir 10 chiffres.'
  }
  if (props.entreprise) {
    for (const champ of ['nom', 'adresse', 'telephone']) if (estVide(ficheEntreprise[champ])) e[`entreprise.${champ}`] = OBLIGATOIRE
    if (!e['entreprise.telephone'] && !telephoneValide(ficheEntreprise.telephone)) e['entreprise.telephone'] = 'Le téléphone doit contenir 10 chiffres.'
    // Avec type="number", v-model donne un nombre, ou '' si le champ est vide.
    for (const { cle } of DELAIS) {
      const valeur = ficheEntreprise[cle]
      if (valeur === '') e[`entreprise.${cle}`] = OBLIGATOIRE
      else if (!Number.isInteger(valeur) || valeur < 0 || valeur > 43200) e[`entreprise.${cle}`] = 'Nombre entier de minutes entre 0 et 43200.'
    }
  }
  erreurs.value = e
  return Object.keys(e).length === 0
}

function enregistrer() {
  if (!valider()) return
  const donnees = { courriel: courriel.value }
  if (props.client) donnees.client = { ...ficheClient }
  if (props.entreprise) donnees.entreprise = { ...ficheEntreprise }
  emit('enregistrer', donnees)
}
</script>

<template>
  <form novalidate @submit.prevent="enregistrer">
    <fieldset v-if="client" class="mb-2">
      <legend class="h5 mb-3">Renseignements personnels</legend>
      <div class="row g-sm-3">
        <div class="col-sm-6">
          <ChampFormulaire id="profil-client-prenom" v-model="ficheClient.prenom" label="Prénom" autocomplete="given-name" requis :erreur="erreurs['client.prenom']" />
        </div>
        <div class="col-sm-6">
          <ChampFormulaire id="profil-client-nom" v-model="ficheClient.nom" label="Nom" autocomplete="family-name" requis :erreur="erreurs['client.nom']" />
        </div>
      </div>
      <ChampFormulaire id="profil-client-telephone" v-model="ficheClient.telephone" label="Téléphone" type="tel" autocomplete="tel" :erreur="erreurs['client.telephone']" />
      <ChampFormulaire
        id="profil-client-adresse"
        v-model="ficheClient.adresse"
        label="Adresse"
        autocomplete="address-line1"
        aide="Localisée par Nominatim · © les contributeurs d’OpenStreetMap"
        :erreur="erreurs['client.adresse']"
      />
    </fieldset>

    <fieldset v-if="entreprise" class="mb-2">
      <legend class="h5 mb-3">Entreprise</legend>
      <ChampFormulaire id="profil-entreprise-nom" v-model="ficheEntreprise.nom" label="Nom de l’entreprise" autocomplete="organization" requis :erreur="erreurs['entreprise.nom']" />
      <ChampFormulaire
        id="profil-entreprise-adresse"
        v-model="ficheEntreprise.adresse"
        label="Adresse"
        autocomplete="on"
        requis
        aide="Localisée par Nominatim · © les contributeurs d’OpenStreetMap"
        :erreur="erreurs['entreprise.adresse']"
      />
      <ChampFormulaire id="profil-entreprise-telephone" v-model="ficheEntreprise.telephone" label="Téléphone" type="tel" autocomplete="tel" requis :erreur="erreurs['entreprise.telephone']" />
      <ChampFormulaire id="profil-entreprise-site-web" v-model="ficheEntreprise.siteWeb" label="Site web" type="url" autocomplete="url" :erreur="erreurs['entreprise.siteWeb']" />
      <ChampFormulaire id="profil-entreprise-description" v-model="ficheEntreprise.description" label="Description" multiligne :erreur="erreurs['entreprise.description']" />
      <div class="row g-sm-3">
        <div v-for="champ in DELAIS" :key="champ.cle" class="col-sm-6 mb-3">
          <label :for="`profil-entreprise-${champ.cle}`" class="form-label">{{ champ.label }}<span class="text-danger" aria-hidden="true"> *</span></label>
          <div class="input-group has-validation">
            <input
              :id="`profil-entreprise-${champ.cle}`"
              v-model="ficheEntreprise[champ.cle]"
              type="number"
              min="0"
              max="43200"
              step="1"
              class="form-control"
              :class="{ 'is-invalid': erreurs[`entreprise.${champ.cle}`] }"
              required
              :aria-invalid="erreurs[`entreprise.${champ.cle}`] ? 'true' : undefined"
              :aria-describedby="`profil-entreprise-${champ.cle}-aide`"
            >
            <span class="input-group-text">min</span>
            <div v-if="erreurs[`entreprise.${champ.cle}`]" class="invalid-feedback">{{ erreurs[`entreprise.${champ.cle}`] }}</div>
          </div>
          <div :id="`profil-entreprise-${champ.cle}-aide`" class="form-text">{{ champ.aide }}</div>
        </div>
      </div>
    </fieldset>

    <fieldset class="mb-2">
      <legend class="h5 mb-3">Compte</legend>
      <ChampFormulaire id="profil-courriel" v-model="courriel" label="Courriel" type="email" autocomplete="email" requis :erreur="erreurs.courriel" />
    </fieldset>

    <button type="submit" class="btn btn-primary" :disabled="enCours">
      {{ enCours ? 'Enregistrement…' : 'Enregistrer' }}
    </button>
  </form>
</template>
