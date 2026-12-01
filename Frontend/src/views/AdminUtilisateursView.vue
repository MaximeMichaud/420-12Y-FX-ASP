<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import ModaleConfirmation from '@/components/ModaleConfirmation.vue'
import { useAdminStore } from '@/stores/admin'
import { lireErreur } from '@/utils/erreurs'
import { ROLES } from '@/utils/libelles'

const admin = useAdminStore()
const filtres = reactive({ q: '', role: '', actif: '' })
const chargement = ref(true)
const message = ref('')
const succes = ref('')

const modale = ref(null)
const cible = ref(null)
const erreurStatut = ref('')
const statutEnCours = ref(false)
const action = computed(() => (cible.value?.actif ? 'Désactiver' : 'Réactiver'))

async function rechercher() {
  chargement.value = true
  message.value = ''
  try {
    await admin.lister(filtres)
  } catch (erreur) {
    message.value = lireErreur(erreur).message
  } finally {
    chargement.value = false
  }
}

function demanderChangement(utilisateur) {
  cible.value = utilisateur
  erreurStatut.value = ''
  succes.value = ''
  modale.value.ouvrir()
}

async function changerStatut() {
  statutEnCours.value = true
  try {
    const { actif, prenom, nom } = await admin.changerStatut(cible.value.id, !cible.value.actif)
    await modale.value.fermer()
    succes.value = `Le compte de ${prenom} ${nom} est maintenant ${actif ? 'actif' : 'inactif'}.`
    // Garde la liste cohérente avec le filtre de statut.
    if (filtres.actif) await rechercher()
  } catch (erreur) {
    erreurStatut.value = lireErreur(erreur).message
  } finally {
    statutEnCours.value = false
  }
}

onMounted(rechercher)
</script>

<template>
  <main class="container py-5">
    <h1 class="h3 mb-4">Utilisateurs</h1>

    <form class="row g-2 align-items-end mb-4" role="search" @submit.prevent="rechercher">
      <div class="col-md-5">
        <label for="filtre-recherche" class="form-label">Rechercher</label>
        <input id="filtre-recherche" v-model="filtres.q" type="search" class="form-control" placeholder="Nom, courriel ou entreprise">
      </div>
      <div class="col-6 col-md-2">
        <label for="filtre-role" class="form-label">Rôle</label>
        <select id="filtre-role" v-model="filtres.role" class="form-select" @change="rechercher">
          <option value="">Tous</option>
          <option v-for="(libelle, role) in ROLES" :key="role" :value="role">{{ libelle }}</option>
        </select>
      </div>
      <div class="col-6 col-md-2">
        <label for="filtre-statut" class="form-label">Statut</label>
        <select id="filtre-statut" v-model="filtres.actif" class="form-select" @change="rechercher">
          <option value="">Tous</option>
          <option value="true">Actifs</option>
          <option value="false">Inactifs</option>
        </select>
      </div>
      <div class="col-md-3 d-grid">
        <button type="submit" class="btn btn-primary">Rechercher</button>
      </div>
    </form>

    <div v-if="succes" class="alert alert-success" role="status">{{ succes }}</div>
    <div v-if="message" class="alert alert-danger" role="alert">{{ message }}</div>
    <p v-if="chargement" class="text-body-secondary" role="status">Chargement…</p>
    <p v-else-if="!admin.utilisateurs.length && !message" class="text-body-secondary">Aucun utilisateur ne correspond à ces critères.</p>

    <div v-else-if="admin.utilisateurs.length" class="table-responsive position-relative">
      <table class="table table-hover align-middle bg-white">
        <caption class="visually-hidden">Liste des utilisateurs</caption>
        <thead>
          <tr>
            <th scope="col">Nom</th>
            <th scope="col">Courriel</th>
            <th scope="col">Rôle</th>
            <th scope="col">Statut</th>
            <th scope="col"><span class="visually-hidden">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="utilisateur in admin.utilisateurs" :key="utilisateur.id">
            <td>
              {{ utilisateur.prenom }} {{ utilisateur.nom }}
              <span v-if="utilisateur.entreprise" class="d-block small text-body-secondary">{{ utilisateur.entreprise.nom }}</span>
            </td>
            <td class="text-break">{{ utilisateur.courriel }}</td>
            <td>{{ ROLES[utilisateur.role] }}</td>
            <td>
              <span class="badge" :class="utilisateur.actif ? 'text-bg-success' : 'text-bg-secondary'">
                {{ utilisateur.actif ? 'Actif' : 'Inactif' }}
              </span>
            </td>
            <td class="text-end text-nowrap">
              <RouterLink :to="{ name: 'admin-utilisateur', params: { id: utilisateur.id } }" class="btn btn-sm btn-outline-primary me-1">
                Détails
              </RouterLink>
              <button
                type="button"
                class="btn btn-sm"
                :class="utilisateur.actif ? 'btn-outline-danger' : 'btn-outline-success'"
                @click="demanderChangement(utilisateur)"
              >
                {{ utilisateur.actif ? 'Désactiver' : 'Réactiver' }}
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <ModaleConfirmation
      ref="modale"
      :titre="`${action} ce compte ?`"
      :libelle-confirmer="action"
      :variante="cible?.actif ? 'danger' : 'success'"
      :en-cours="statutEnCours"
      @confirmer="changerStatut"
    >
      <p v-if="cible" class="mb-0">
        <template v-if="cible.actif">
          {{ cible.prenom }} {{ cible.nom }} ne pourra plus se connecter. Son compte et ses données sont conservés.
        </template>
        <template v-else>
          {{ cible.prenom }} {{ cible.nom }} pourra de nouveau se connecter avec son mot de passe actuel.
        </template>
      </p>
      <div v-if="erreurStatut" class="alert alert-danger mt-3 mb-0" role="alert">{{ erreurStatut }}</div>
    </ModaleConfirmation>
  </main>
</template>
