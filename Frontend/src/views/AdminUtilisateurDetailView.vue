<script setup>
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import FormulaireMotDePasse from '@/components/FormulaireMotDePasse.vue'
import FormulaireProfil from '@/components/FormulaireProfil.vue'
import { useAdminStore } from '@/stores/admin'
import { lireErreur } from '@/utils/erreurs'
import { ROLES } from '@/utils/libelles'

const route = useRoute()
const admin = useAdminStore()
const compte = ref(null)
const message = ref('')

const profil = ref({ erreurs: {}, message: '', succes: '', enCours: false })
const reinitialisation = ref({ erreurs: {}, message: '', succes: '', enCours: false })
const formulaireMotDePasse = ref(null)

onMounted(async () => {
  try {
    compte.value = await admin.charger(route.params.id)
  } catch (erreur) {
    message.value = lireErreur(erreur).message
  }
})

async function enregistrer(donnees) {
  profil.value.message = ''
  profil.value.succes = ''
  profil.value.enCours = true
  try {
    compte.value = await admin.enregistrer(route.params.id, donnees)
    profil.value.erreurs = {}
    profil.value.succes = 'Les renseignements du compte sont enregistrés.'
  } catch (erreur) {
    const resultat = lireErreur(erreur)
    profil.value.message = resultat.message
    profil.value.erreurs = resultat.erreurs
  } finally {
    profil.value.enCours = false
  }
}

async function reinitialiser({ nouveauMotDePasse }) {
  reinitialisation.value.message = ''
  reinitialisation.value.succes = ''
  reinitialisation.value.enCours = true
  try {
    await admin.reinitialiserMotDePasse(route.params.id, nouveauMotDePasse)
    formulaireMotDePasse.value.vider()
    reinitialisation.value.succes = 'Mot de passe temporaire enregistré. Transmettez-le à l’utilisateur hors de l’application.'
  } catch (erreur) {
    const resultat = lireErreur(erreur)
    reinitialisation.value.message = resultat.message
    reinitialisation.value.erreurs = resultat.erreurs
  } finally {
    reinitialisation.value.enCours = false
  }
}
</script>

<template>
  <main class="container py-5">
    <p><RouterLink :to="{ name: 'admin-utilisateurs' }">← Retour à la liste des utilisateurs</RouterLink></p>
    <div v-if="message" class="alert alert-danger" role="alert">{{ message }}</div>
    <p v-else-if="!compte" class="text-body-secondary" role="status">Chargement…</p>

    <template v-else>
      <h1 class="h3 mb-1">{{ compte.utilisateur.prenom }} {{ compte.utilisateur.nom }}</h1>
      <p class="mb-4">
        {{ ROLES[compte.utilisateur.role] }}
        <span class="badge ms-2" :class="compte.utilisateur.actif ? 'text-bg-success' : 'text-bg-secondary'">
          {{ compte.utilisateur.actif ? 'Actif' : 'Inactif' }}
        </span>
      </p>

      <div class="row g-4">
        <section class="col-lg-7" aria-labelledby="titre-renseignements">
          <div class="carte-formulaire mw-100">
            <h2 id="titre-renseignements" class="h4 mb-3">Corriger les renseignements</h2>
            <div v-if="profil.succes" class="alert alert-success" role="status">{{ profil.succes }}</div>
            <div v-if="profil.message" class="alert alert-danger" role="alert">{{ profil.message }}</div>
            <FormulaireProfil
              :utilisateur="compte.utilisateur"
              :entreprise="compte.entreprise"
              :avec-entreprise="compte.utilisateur.role === 'entreprise'"
              :erreurs-serveur="profil.erreurs"
              :en-cours="profil.enCours"
              @enregistrer="enregistrer"
            />
          </div>
        </section>

        <section class="col-lg-5" aria-labelledby="titre-reinitialisation">
          <div class="carte-formulaire mw-100">
            <h2 id="titre-reinitialisation" class="h4 mb-2">Réinitialiser le mot de passe</h2>
            <p class="text-body-secondary small">
              Choisissez un mot de passe temporaire et transmettez-le à l’utilisateur. Il pourra ensuite le changer dans son profil.
            </p>
            <div v-if="reinitialisation.succes" class="alert alert-success" role="status">{{ reinitialisation.succes }}</div>
            <div v-if="reinitialisation.message" class="alert alert-danger" role="alert">{{ reinitialisation.message }}</div>
            <FormulaireMotDePasse
              ref="formulaireMotDePasse"
              :avec-actuel="false"
              prefixe="reinitialisation"
              libelle-bouton="Réinitialiser le mot de passe"
              :erreurs-serveur="reinitialisation.erreurs"
              :en-cours="reinitialisation.enCours"
              @soumettre="reinitialiser"
            />
          </div>
        </section>
      </div>
    </template>
  </main>
</template>
