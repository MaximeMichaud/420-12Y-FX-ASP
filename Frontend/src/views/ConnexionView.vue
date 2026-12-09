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
  'compte-desactive': 'Votre compte est désactivé. Pour le réactiver, connectez-vous avec votre courriel et votre mot de passe.',
  reserver: 'Connectez-vous avec votre compte client pour réserver ce créneau.',
}

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const champs = reactive({ courriel: '', motDePasse: '' })
const erreurs = ref({})
const message = ref('')
const enCours = ref(false)
const reactivable = ref(false)
const information = computed(() => INFORMATIONS[route.query.message] ?? '')

function destination() {
  return route.query.redirection || auth.accueil
}

async function connecter() {
  const e = {}
  if (estVide(champs.courriel)) e.courriel = OBLIGATOIRE
  else if (!courrielValide(champs.courriel)) e.courriel = 'Adresse courriel invalide.'
  if (estVide(champs.motDePasse)) e.motDePasse = OBLIGATOIRE
  erreurs.value = e
  message.value = ''
  reactivable.value = false
  if (Object.keys(e).length) return

  enCours.value = true
  try {
    await auth.connecter(champs.courriel, champs.motDePasse)
    await router.push(destination())
  } catch (erreur) {
    const resultat = lireErreur(erreur)
    message.value = resultat.message
    erreurs.value = resultat.erreurs
    // Le 403 d’un compte désactivé par son propriétaire porte reactivable: true ; désactivé par un administrateur, false.
    reactivable.value = erreur.response?.data?.reactivable === true
  } finally {
    enCours.value = false
  }
}

// Le courriel et le mot de passe déjà saisis servent à la réactivation ; ensuite, comme après une connexion.
async function reactiver() {
  message.value = ''
  enCours.value = true
  try {
    await auth.reactiver(champs.courriel, champs.motDePasse)
    await router.push(destination())
  } catch (erreur) {
    message.value = lireErreur(erreur).message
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
      <button v-if="reactivable" type="button" class="btn btn-outline-primary w-100 mb-3" :disabled="enCours" @click="reactiver">
        Réactiver mon compte
      </button>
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
