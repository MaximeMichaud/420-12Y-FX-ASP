<script setup>
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ChampFormulaire from '@/components/ChampFormulaire.vue'
import { useAuthStore } from '@/stores/auth'
import { lireErreur } from '@/utils/erreurs'
import { OBLIGATOIRE, estVide, courrielValide } from '@/utils/validation'

const INFORMATIONS = {
  inscription: 'Votre compte est créé. Connectez-vous pour continuer.',
  'session-expiree': 'Votre session a pris fin. Veuillez vous reconnecter.',
  'compte-desactive': 'Votre compte est désactivé. Seul un administrateur peut le réactiver.',
  reserver: 'Connectez-vous avec votre compte client pour réserver ce créneau.',
}

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const champs = reactive({ courriel: '', motDePasse: '' })
const erreurs = ref({})
const message = ref('')
const enCours = ref(false)
const information = computed(() => INFORMATIONS[route.query.message] ?? '')

function destination() {
  const redirection = route.query.redirection
  return typeof redirection === 'string' && redirection.startsWith('/') && !redirection.startsWith('//')
    ? redirection
    : auth.accueil
}

async function connecter() {
  const e = {}
  if (estVide(champs.courriel)) e.courriel = OBLIGATOIRE
  else if (!courrielValide(champs.courriel)) e.courriel = 'Adresse courriel invalide.'
  if (estVide(champs.motDePasse)) e.motDePasse = OBLIGATOIRE
  erreurs.value = e
  message.value = ''
  if (Object.keys(e).length) return

  enCours.value = true
  try {
    await auth.connecter(champs.courriel, champs.motDePasse)
    await router.push(destination())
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
  <main class="container py-5">
    <div class="carte-formulaire mx-auto">
      <h1 class="h3 mb-4">Connexion</h1>
      <div v-if="information" class="alert alert-info" role="status">{{ information }}</div>
      <div v-if="message" class="alert alert-danger" role="alert">{{ message }}</div>
      <form novalidate @submit.prevent="connecter">
        <ChampFormulaire id="courriel" v-model="champs.courriel" label="Courriel" type="email" autocomplete="email" requis :erreur="erreurs.courriel" />
        <ChampFormulaire
          id="mot-de-passe"
          v-model="champs.motDePasse"
          label="Mot de passe"
          type="password"
          autocomplete="current-password"
          requis
          :erreur="erreurs.motDePasse"
        />
        <button type="submit" class="btn btn-primary w-100" :disabled="enCours">
          {{ enCours ? 'Connexion…' : 'Se connecter' }}
        </button>
      </form>
      <p class="text-body-secondary small mt-3 mb-0">
        Mot de passe oublié ? Communiquez avec l’administrateur de la plateforme pour le réinitialiser.
      </p>
      <hr>
      <p class="mb-1">Pas encore de compte ? <RouterLink :to="{ name: 'inscription' }">Créer un compte client</RouterLink></p>
      <p class="mb-0">Vous êtes une entreprise ? <RouterLink :to="{ name: 'inscription-entreprise' }">Inscrire mon entreprise</RouterLink></p>
    </div>
  </main>
</template>
