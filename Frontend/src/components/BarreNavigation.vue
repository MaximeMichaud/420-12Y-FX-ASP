<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { ROLES } from '@/utils/libelles'

const LIENS_PAR_ROLE = {
  client: [{ nom: 'client-accueil', libelle: 'Mon espace' }],
  entreprise: [{ nom: 'entreprise-accueil', libelle: 'Mon entreprise' }],
  admin: [
    { nom: 'admin-accueil', libelle: 'Administration' },
    { nom: 'admin-utilisateurs', libelle: 'Utilisateurs' },
  ],
}
const LIENS_VISITEUR = [
  { nom: 'connexion', libelle: 'Connexion' },
  { nom: 'inscription', libelle: 'Créer un compte' },
  { nom: 'inscription-entreprise', libelle: 'Inscrire mon entreprise' },
]

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const menuOuvert = ref(false)

const liens = computed(() =>
  auth.estConnecte ? [...LIENS_PAR_ROLE[auth.role], { nom: 'profil', libelle: 'Mon profil' }] : LIENS_VISITEUR,
)

// Each link also closes the menu on click, because a link to the current page leaves the URL unchanged.
watch(() => route.fullPath, () => {
  menuOuvert.value = false
})

function deconnecter() {
  auth.deconnecter()
  router.push({ name: 'accueil' })
}
</script>

<template>
  <header>
    <nav class="navbar navbar-expand-md bg-primary" data-bs-theme="dark" aria-label="Navigation principale">
      <div class="container">
        <RouterLink class="navbar-brand fw-semibold" :to="{ name: 'accueil' }" @click="menuOuvert = false">Gestion de rendez-vous</RouterLink>
        <button
          class="navbar-toggler"
          type="button"
          aria-controls="menu-principal"
          :aria-expanded="menuOuvert ? 'true' : 'false'"
          aria-label="Afficher ou masquer le menu"
          @click="menuOuvert = !menuOuvert"
        >
          <span class="navbar-toggler-icon"></span>
        </button>
        <div id="menu-principal" class="collapse navbar-collapse" :class="{ show: menuOuvert }">
          <ul class="navbar-nav me-auto">
            <li v-for="lien in liens" :key="lien.nom" class="nav-item">
              <RouterLink class="nav-link" active-class="active" :to="{ name: lien.nom }" @click="menuOuvert = false">
                {{ lien.libelle }}
              </RouterLink>
            </li>
          </ul>
          <div v-if="auth.estConnecte" class="d-flex flex-column flex-md-row align-items-md-center gap-2 pb-3 pb-md-0">
            <span class="navbar-text text-light">{{ auth.utilisateur.prenom }} {{ auth.utilisateur.nom }} · {{ ROLES[auth.role] }}</span>
            <button type="button" class="btn btn-outline-light btn-sm" @click="deconnecter">Se déconnecter</button>
          </div>
        </div>
      </div>
    </nav>
  </header>
</template>
