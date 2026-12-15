<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import NotificationBell from '@/components/NotificationBell.vue'
import { useAuthStore } from '@/stores/auth'
import { ROLES } from '@/utils/libelles'

const LIENS_PAR_ROLE = {
  client: [
    { nom: 'client-accueil', libelle: 'Mon espace' },
    { nom: 'mes-rendez-vous', libelle: 'Mes rendez-vous' },
    { nom: 'entreprises', libelle: 'Entreprises' },
   // { nom: 'favoris', libelle: 'Mes favoris' }, // Pas de page pour les favoris
  ],
  entreprise: [
    { nom: 'entreprise-accueil', libelle: 'Mon entreprise' },
    { nom: 'rendez-vous-entreprise', libelle: 'Mes rendez-vous' },
    { nom: 'calendrier', libelle: 'Calendrier' },
    { nom: 'entreprises', libelle: 'Entreprises' },
  ],
  admin: [
    { nom: 'admin-accueil', libelle: 'Administration' },
    { nom: 'admin-utilisateurs', libelle: 'Utilisateurs' },
    { nom: 'admin-categories', libelle: 'Catégories' },
    { nom: 'admin-moderation', libelle: 'Modération' },
  ],
}
const LIENS_VISITEUR = [
  { nom: 'entreprises', libelle: 'Entreprises' },
  { nom: 'connexion', libelle: 'Connexion' },
  { nom: 'inscription', libelle: 'Créer un compte' },
  { nom: 'inscription-entreprise', libelle: 'Inscrire mon entreprise' },
]

const auth = useAuthStore()
const router = useRouter()
const menuOuvert = ref(false)

const liens = computed(() =>
  auth.estConnecte ? [...LIENS_PAR_ROLE[auth.role], { nom: 'profil', libelle: 'Mon profil' }] : LIENS_VISITEUR,
)

function deconnecter() {
  menuOuvert.value = false
  auth.deconnecter()
  router.push({ name: 'accueil' })
}
</script>

<template>
  <header>
    <nav class="navbar navbar-expand-xl bg-primary" data-bs-theme="dark" aria-label="Navigation principale">
      <div class="container">
        <RouterLink class="navbar-brand fw-semibold" :to="{ name: 'accueil' }" @click="menuOuvert = false">Gestion de rendez-vous</RouterLink>
        <button
          class="navbar-toggler"
          type="button"
          aria-controls="menu-principal"
          :aria-expanded="menuOuvert"
          aria-label="Afficher ou masquer le menu"
          @click="menuOuvert = !menuOuvert"
        >
          <span class="navbar-toggler-icon"></span>
        </button>
        <div id="menu-principal" class="collapse navbar-collapse" :class="{ show: menuOuvert }">
          <ul class="navbar-nav me-auto">
            <li v-for="lien in liens" :key="lien.nom" class="nav-item">
              <RouterLink class="nav-link text-nowrap" active-class="active" :to="{ name: lien.nom }" @click="menuOuvert = false">
                {{ lien.libelle }}
              </RouterLink>
            </li>
          </ul>
          <div v-if="auth.estConnecte" class="d-flex flex-column flex-xl-row align-items-xl-center gap-2 pb-3 pb-xl-0">
            <NotificationBell />
            <!-- Entre 1200 et 1400 px, la place manque sur une ligne : le rôle est masqué, le courriel reste. -->
            <span class="navbar-text text-light text-nowrap">
              {{ auth.utilisateur.courriel }}<span class="d-xl-none d-xxl-inline"> · {{ ROLES[auth.role] }}</span>
            </span>
            <button type="button" class="btn btn-outline-light btn-sm text-nowrap" @click="deconnecter">Se déconnecter</button>
          </div>
        </div>
      </div>
    </nav>
  </header>
</template>
