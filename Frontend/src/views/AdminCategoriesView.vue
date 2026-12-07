<script setup>
import { onMounted, ref } from 'vue'
import ModaleConfirmation from '@/components/ModaleConfirmation.vue'
import { useAdminStore } from '@/stores/admin'
import { lireErreur } from '@/utils/erreurs'
import { OBLIGATOIRE, estVide } from '@/utils/validation'

const admin = useAdminStore()
const chargement = ref(true)
const message = ref('')
const succes = ref('')

const nouveauNom = ref('')
const erreurAjout = ref('')
const ajoutEnCours = ref(false)

// Id de la catégorie en train d’être renommée, ou null.
const enEdition = ref(null)
const nomEdition = ref('')
const erreurEdition = ref('')

const modale = ref(null)
const cible = ref(null)
const erreurSuppression = ref('')
const suppressionEnCours = ref(false)

onMounted(async () => {
  try {
    await admin.listerCategories()
  } catch (erreur) {
    message.value = lireErreur(erreur).message
  } finally {
    chargement.value = false
  }
})

function effacerMessages() {
  message.value = ''
  succes.value = ''
  erreurAjout.value = ''
}

async function ajouter() {
  effacerMessages()
  erreurAjout.value = estVide(nouveauNom.value) ? OBLIGATOIRE : ''
  if (erreurAjout.value) return
  ajoutEnCours.value = true
  try {
    const categorie = await admin.creerCategorie(nouveauNom.value)
    nouveauNom.value = ''
    succes.value = `La catégorie « ${categorie.nom} » est ajoutée.`
  } catch (erreur) {
    const resultat = lireErreur(erreur)
    erreurAjout.value = resultat.erreurs.nom || resultat.message
  } finally {
    ajoutEnCours.value = false
  }
}

function commencerEdition(categorie) {
  effacerMessages()
  enEdition.value = categorie.id
  nomEdition.value = categorie.nom
  erreurEdition.value = ''
}

async function renommer(categorie) {
  erreurEdition.value = estVide(nomEdition.value) ? OBLIGATOIRE : ''
  if (erreurEdition.value) return
  try {
    const { nom } = await admin.modifierCategorie(categorie.id, { nom: nomEdition.value })
    enEdition.value = null
    succes.value = `La catégorie s’appelle maintenant « ${nom} ».`
  } catch (erreur) {
    const resultat = lireErreur(erreur)
    erreurEdition.value = resultat.erreurs.nom || resultat.message
  }
}

async function changerStatut(categorie) {
  effacerMessages()
  try {
    const { nom, actif } = await admin.modifierCategorie(categorie.id, { actif: !categorie.actif })
    succes.value = `La catégorie « ${nom} » est maintenant ${actif ? 'active' : 'inactive'}.`
  } catch (erreur) {
    message.value = lireErreur(erreur).message
  }
}

function demanderSuppression(categorie) {
  effacerMessages()
  cible.value = categorie
  erreurSuppression.value = ''
  modale.value.ouvrir()
}

// Une catégorie qui a des services n’est pas supprimée : l’API répond 409 et la modale reste ouverte avec le message.
async function supprimer() {
  suppressionEnCours.value = true
  try {
    await admin.supprimerCategorie(cible.value.id)
    modale.value.fermer()
    succes.value = `La catégorie « ${cible.value.nom} » est supprimée.`
  } catch (erreur) {
    erreurSuppression.value = lireErreur(erreur).message
  } finally {
    suppressionEnCours.value = false
  }
}
</script>

<template>
  <main class="container py-5">
    <h1 class="h3 mb-4">Catégories</h1>

    <form class="row mb-4" novalidate @submit.prevent="ajouter">
      <div class="col-md-6">
        <label for="categorie-nom" class="form-label">Nouvelle catégorie</label>
        <div class="input-group has-validation">
          <input
            id="categorie-nom"
            v-model="nouveauNom"
            class="form-control"
            :class="{ 'is-invalid': erreurAjout }"
            :aria-invalid="erreurAjout ? 'true' : undefined"
            :aria-describedby="erreurAjout ? 'categorie-nom-erreur' : undefined"
          >
          <button type="submit" class="btn btn-primary" :disabled="ajoutEnCours">Ajouter</button>
          <div v-if="erreurAjout" id="categorie-nom-erreur" class="invalid-feedback">{{ erreurAjout }}</div>
        </div>
      </div>
    </form>

    <div v-if="succes" class="alert alert-success" role="status">{{ succes }}</div>
    <div v-if="message" class="alert alert-danger" role="alert">{{ message }}</div>
    <p v-if="chargement" class="text-body-secondary" role="status">Chargement…</p>
    <p v-else-if="!admin.categories.length && !message" class="text-body-secondary">Aucune catégorie pour l’instant.</p>

    <div v-else-if="admin.categories.length" class="table-responsive">
      <table class="table table-hover align-middle bg-white">
        <caption class="visually-hidden">Liste des catégories</caption>
        <thead>
          <tr>
            <th scope="col">Nom</th>
            <th scope="col">Statut</th>
            <th scope="col"><span class="visually-hidden">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="categorie in admin.categories" :key="categorie.id">
            <td>
              <form v-if="enEdition === categorie.id" class="d-flex flex-wrap gap-2 align-items-start" novalidate @submit.prevent="renommer(categorie)">
                <div class="flex-grow-1">
                  <label :for="`renommer-${categorie.id}`" class="visually-hidden">Nouveau nom de la catégorie</label>
                  <input
                    :id="`renommer-${categorie.id}`"
                    v-model="nomEdition"
                    class="form-control form-control-sm"
                    :class="{ 'is-invalid': erreurEdition }"
                    :aria-invalid="erreurEdition ? 'true' : undefined"
                  >
                  <div v-if="erreurEdition" class="invalid-feedback">{{ erreurEdition }}</div>
                </div>
                <button type="submit" class="btn btn-sm btn-primary">Enregistrer</button>
                <button type="button" class="btn btn-sm btn-outline-secondary" @click="enEdition = null">Annuler</button>
              </form>
              <template v-else>{{ categorie.nom }}</template>
            </td>
            <td>
              <span class="badge" :class="categorie.actif ? 'text-bg-success' : 'text-bg-secondary'">
                {{ categorie.actif ? 'Active' : 'Inactive' }}
              </span>
            </td>
            <td>
              <div class="d-flex flex-wrap justify-content-end gap-1">
                <button
                  v-if="enEdition !== categorie.id"
                  type="button"
                  class="btn btn-sm btn-outline-primary"
                  @click="commencerEdition(categorie)"
                >
                  Renommer
                </button>
                <button
                  type="button"
                  class="btn btn-sm"
                  :class="categorie.actif ? 'btn-outline-secondary' : 'btn-outline-success'"
                  @click="changerStatut(categorie)"
                >
                  {{ categorie.actif ? 'Désactiver' : 'Réactiver' }}
                </button>
                <button type="button" class="btn btn-sm btn-outline-danger" @click="demanderSuppression(categorie)">Supprimer</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <ModaleConfirmation
      ref="modale"
      titre="Supprimer cette catégorie ?"
      libelle-confirmer="Supprimer"
      :en-cours="suppressionEnCours"
      @confirmer="supprimer"
    >
      <p class="mb-0">La catégorie « {{ cible.nom }} » sera supprimée définitivement.</p>
      <div v-if="erreurSuppression" class="alert alert-danger mt-3 mb-0" role="alert">{{ erreurSuppression }}</div>
    </ModaleConfirmation>
  </main>
</template>
