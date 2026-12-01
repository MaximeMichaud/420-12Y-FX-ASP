<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import FormulaireInscription from '@/components/FormulaireInscription.vue'
import { useAuthStore } from '@/stores/auth'
import { lireErreur } from '@/utils/erreurs'

// Sert aux deux inscriptions, client et entreprise : le routeur passe avecEntreprise.
const props = defineProps({ avecEntreprise: Boolean })
const auth = useAuthStore()
const router = useRouter()
const erreursServeur = ref({})
const message = ref('')
const enCours = ref(false)

async function inscrire(donnees) {
  enCours.value = true
  message.value = ''
  try {
    await (props.avecEntreprise ? auth.inscrireEntreprise(donnees) : auth.inscrire(donnees))
    // Pas de connexion automatique : le nouveau compte se connecte sur la page de connexion.
    await router.push({ name: 'connexion', query: { message: 'inscription' } })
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
      <h1 class="h3 mb-1">{{ avecEntreprise ? 'Inscrire mon entreprise' : 'Créer mon compte client' }}</h1>
      <p class="text-body-secondary mb-4">Les champs marqués d’un astérisque (*) sont obligatoires.</p>
      <div v-if="message" class="alert alert-danger" role="alert">{{ message }}</div>
      <FormulaireInscription :avec-entreprise="avecEntreprise" :erreurs-serveur="erreursServeur" :en-cours="enCours" @soumettre="inscrire" />
      <p class="mt-4 mb-0">Déjà inscrit ? <RouterLink :to="{ name: 'connexion' }">Se connecter</RouterLink></p>
    </div>
  </main>
</template>
