<script setup>
import { ref } from 'vue'
import FormulaireMotDePasse from '@/components/FormulaireMotDePasse.vue'
import { useProfilStore } from '@/stores/profil'
import { lireErreur } from '@/utils/erreurs'

const profil = useProfilStore()
const formulaire = ref(null)
const erreursServeur = ref({})
const message = ref('')
const succes = ref('')
const enCours = ref(false)

async function changer({ motDePasseActuel, nouveauMotDePasse }) {
  enCours.value = true
  message.value = ''
  succes.value = ''
  try {
    await profil.changerMotDePasse(motDePasseActuel, nouveauMotDePasse)
    formulaire.value.vider()
    succes.value = 'Votre mot de passe a été changé.'
  } catch (erreur) {
    const resultat = lireErreur(erreur)
    message.value = resultat.message
    erreursServeur.value = resultat.erreurs
  } finally {
    enCours.value = false
  }
}
</script>

<template>
  <main class="container py-5">
    <div class="carte-formulaire mx-auto">
      <h1 class="h3 mb-4">Changer mon mot de passe</h1>
      <div v-if="succes" class="alert alert-success" role="status">{{ succes }}</div>
      <div v-if="message" class="alert alert-danger" role="alert">{{ message }}</div>
      <FormulaireMotDePasse ref="formulaire" :erreurs-serveur="erreursServeur" :en-cours="enCours" @soumettre="changer" />
      <p class="mt-4 mb-0"><RouterLink :to="{ name: 'profil' }">Retour à mon profil</RouterLink></p>
    </div>
  </main>
</template>
