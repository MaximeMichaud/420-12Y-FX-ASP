<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import FormulaireLogo from '@/components/FormulaireLogo.vue'
import FormulaireProfil from '@/components/FormulaireProfil.vue'
import ModaleConfirmation from '@/components/ModaleConfirmation.vue'
import { useAuthStore } from '@/stores/auth'
import { useProfilStore } from '@/stores/profil'
import { lireErreur } from '@/utils/erreurs'

const auth = useAuthStore()
const profil = useProfilStore()
const router = useRouter()
const modale = ref(null)
const erreurDesactivation = ref('')
const desactivationEnCours = ref(false)
const erreursServeur = ref({})
const message = ref('')
const succes = ref('')
const enCours = ref(false)

onMounted(async () => {
  try {
    await profil.charger()
  } catch (erreur) {
    message.value = lireErreur(erreur).message
  }
})

async function enregistrer(donnees) {
  enCours.value = true
  message.value = ''
  succes.value = ''
  try {
    await profil.enregistrer(donnees)
    erreursServeur.value = {}
    succes.value = 'Vos renseignements sont enregistrés.'
  } catch (erreur) {
    const resultat = lireErreur(erreur)
    message.value = resultat.message
    erreursServeur.value = resultat.erreurs
  } finally {
    enCours.value = false
  }
}

function demanderDesactivation() {
  erreurDesactivation.value = ''
  modale.value.ouvrir()
}

async function desactiver() {
  desactivationEnCours.value = true
  try {
    await auth.desactiverCompte()
    await modale.value.fermer()
    await router.push({ name: 'connexion', query: { message: 'compte-desactive' } })
  } catch (erreur) {
    erreurDesactivation.value = lireErreur(erreur).message
  } finally {
    desactivationEnCours.value = false
  }
}
</script>

<template>
  <main class="container py-5">
    <div class="carte-formulaire mx-auto">
      <h1 class="h3 mb-4">Mon profil</h1>
      <div v-if="succes" class="alert alert-success" role="status">{{ succes }}</div>
      <div v-if="message" class="alert alert-danger" role="alert">{{ message }}</div>
      <p v-if="!profil.utilisateur && !message" class="text-body-secondary" role="status">Chargement…</p>
      <template v-if="profil.utilisateur">
        <FormulaireProfil
          :utilisateur="profil.utilisateur"
          :client="profil.client"
          :entreprise="profil.entreprise"
          :erreurs-serveur="erreursServeur"
          :en-cours="enCours"
          @enregistrer="enregistrer"
        />
        <template v-if="profil.entreprise">
          <hr class="my-4">
          <h2 class="h5">Logo</h2>
          <FormulaireLogo />
          <hr class="my-4">
          <h2 class="h5">Horaires</h2>
          <p class="text-body-secondary small">Vos heures d’ouverture, affichées aux clients, et vos périodes bloquées comme les vacances.</p>
          <RouterLink :to="{ name: 'horaires' }" class="btn btn-outline-primary">Mes horaires</RouterLink>
        </template>
        <hr class="my-4">
        <h2 class="h5">Sécurité</h2>
        <RouterLink :to="{ name: 'mot-de-passe' }" class="btn btn-outline-primary">Changer mon mot de passe</RouterLink>
        <hr class="my-4">
        <h2 class="h5">Désactiver mon compte</h2>
        <p class="text-body-secondary small">
          Votre compte et vos données sont conservés, mais vous ne pourrez plus vous connecter.
          Seul un administrateur peut réactiver un compte.
        </p>
        <button type="button" class="btn btn-outline-danger" @click="demanderDesactivation">Désactiver mon compte</button>
      </template>
      <ModaleConfirmation
        ref="modale"
        titre="Désactiver mon compte ?"
        libelle-confirmer="Désactiver"
        :en-cours="desactivationEnCours"
        @confirmer="desactiver"
      >
        <p class="mb-0">Vous serez déconnecté et ne pourrez plus vous connecter avec ce compte.</p>
        <div v-if="erreurDesactivation" class="alert alert-danger mt-3 mb-0" role="alert">{{ erreurDesactivation }}</div>
      </ModaleConfirmation>
    </div>
  </main>
</template>
