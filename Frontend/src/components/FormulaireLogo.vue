<script setup>
import { ref } from 'vue'
import LogoEntreprise from './LogoEntreprise.vue'
import { useProfilStore } from '@/stores/profil'
import { lireErreur } from '@/utils/erreurs'

const profil = useProfilStore()
const champ = ref(null)
const fichier = ref(null)
const apercu = ref('')
const erreur = ref('')
const succes = ref('')
const enCours = ref(false)

// L’image choisie s’affiche avant l’envoi grâce à une adresse locale (createObjectURL) ; revokeObjectURL libère la précédente.
function choisir() {
  URL.revokeObjectURL(apercu.value)
  fichier.value = champ.value.files[0] ?? null
  apercu.value = fichier.value ? URL.createObjectURL(fichier.value) : ''
  erreur.value = ''
  succes.value = ''
}

function viderChoix() {
  URL.revokeObjectURL(apercu.value)
  fichier.value = null
  apercu.value = ''
  champ.value.value = ''
}

async function executer(action, message) {
  enCours.value = true
  erreur.value = ''
  succes.value = ''
  try {
    await action()
    succes.value = message
  } catch (e) {
    erreur.value = lireErreur(e).message
  } finally {
    // Succès ou refus, l’aperçu disparaît : le logo affiché redevient celui enregistré, le nouveau ou l’ancien.
    viderChoix()
    enCours.value = false
  }
}

const enregistrer = () => executer(() => profil.changerLogo(fichier.value), 'Le logo est enregistré.')
const retirer = () => executer(profil.retirerLogo, 'Le logo est retiré.')
</script>

<template>
  <form class="d-flex align-items-start gap-3" novalidate @submit.prevent="enregistrer">
    <LogoEntreprise :nom="profil.entreprise.nom" :logo="profil.entreprise.logo" :apercu="apercu" />
    <div class="flex-grow-1">
      <label for="profil-logo" class="form-label">Image du logo</label>
      <input
        id="profil-logo"
        ref="champ"
        type="file"
        class="form-control"
        :class="{ 'is-invalid': erreur }"
        accept="image/png,image/jpeg,image/webp"
        :aria-describedby="erreur ? 'profil-logo-aide profil-logo-erreur' : 'profil-logo-aide'"
        @change="choisir"
      >
      <div id="profil-logo-aide" class="form-text">PNG, JPEG ou WebP, 2 Mo au maximum.</div>
      <div v-if="erreur" id="profil-logo-erreur" class="invalid-feedback">{{ erreur }}</div>
      <div v-if="succes" class="form-text text-success" role="status">{{ succes }}</div>
      <div class="d-flex flex-wrap gap-2 mt-2">
        <button type="submit" class="btn btn-primary" :disabled="!fichier || enCours">Enregistrer le logo</button>
        <button v-if="profil.entreprise.logo" type="button" class="btn btn-outline-danger" :disabled="enCours" @click="retirer">
          Retirer le logo
        </button>
      </div>
    </div>
  </form>
</template>
