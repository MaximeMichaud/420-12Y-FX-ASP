import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import AccueilView from '@/views/AccueilView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'accueil', component: AccueilView, meta: { titre: 'Accueil' } },
    {
      path: '/connexion',
      name: 'connexion',
      component: () => import('@/views/ConnexionView.vue'),
      meta: { visiteur: true, titre: 'Connexion' },
    },
    {
      path: '/inscription',
      name: 'inscription',
      component: () => import('@/views/InscriptionView.vue'),
      meta: { visiteur: true, titre: 'Créer un compte client' },
    },
    {
      path: '/inscription-entreprise',
      name: 'inscription-entreprise',
      component: () => import('@/views/InscriptionView.vue'),
      props: { avecEntreprise: true },
      meta: { visiteur: true, titre: 'Inscrire mon entreprise' },
    },
    {
      path: '/entreprises',
      name: 'entreprises',
      /*
      component: () => import('@/views/EntreprisesListView.vue'),
      */
      component: () => import('@/components/FavorisFilter.vue'),
      meta: { titre: 'Entreprises' },
    },
    {
      path: '/entreprises/:id(\\d+)',
      name: 'fiche-entreprise',
      /*
      component: () => import('@/views/EntrepriseView.vue'),
      */
      component: () => import('@/components/FavorisCard.vue'),
      props: true,
      meta: { titre: 'Fiche de l’entreprise' },
    },
    {
      path: '/client',
      name: 'client-accueil',
      component: () => import('@/views/ClientAccueilView.vue'),
      meta: { requiresAuth: true, roles: ['client'], titre: 'Espace client' },
    },
    {
      path: '/client/rendez-vous',
      name: 'mes-rendez-vous',
      component: () => import('@/views/MesRendezVousView.vue'),
      meta: { requiresAuth: true, roles: ['client'], titre: 'Mes rendez-vous' },
    },
    {
      path: '/entreprise',
      name: 'entreprise-accueil',
      component: () => import('@/views/EntrepriseAccueilView.vue'),
      meta: { requiresAuth: true, roles: ['entreprise'], titre: 'Espace entreprise' },
    },
    {
      path: '/entreprise/services/nouveau',
      name: 'service-nouveau',
      component: () => import('@/views/ServiceFormView.vue'),
      meta: { requiresAuth: true, roles: ['entreprise'], titre: 'Publier un service' },
    },
    {
      path: '/entreprise/services/:id(\\d+)/modifier',
      name: 'service-modifier',
      component: () => import('@/views/ServiceFormView.vue'),
      props: true,
      meta: { requiresAuth: true, roles: ['entreprise'], titre: 'Modifier un service' },
    },
    {
      path: '/entreprise/horaires',
      name: 'horaires',
      component: () => import('@/views/DisponibilitesView.vue'),
      meta: { requiresAuth: true, roles: ['entreprise'], titre: 'Mes horaires' },
    },
    {
      path: '/entreprise/rendez-vous',
      name: 'rendez-vous-entreprise',
      component: () => import('@/views/MesRendezVousView.vue'),
      meta: { requiresAuth: true, roles: ['entreprise'], titre: 'Mes rendez-vous' },
    },
    {
      path: '/entreprise/calendrier',
      name: 'calendrier',
      component: () => import('@/views/CalendrierView.vue'),
      meta: { requiresAuth: true, roles: ['entreprise'], titre: 'Mon calendrier' },
    },
    {
      path: '/entreprise/tableau-de-bord',
      name: 'tableau-de-bord',
      component: () => import('@/views/DashboardView.vue'),
      meta: { requiresAuth: true, roles: ['entreprise'], titre: 'Tableau de bord' },
    },
    {
      path: '/admin',
      name: 'admin-accueil',
      component: () => import('@/views/AdminAccueilView.vue'),
      meta: { requiresAuth: true, roles: ['admin'], titre: 'Administration' },
    },
    {
      path: '/admin/utilisateurs',
      name: 'admin-utilisateurs',
      component: () => import('@/views/AdminUtilisateursView.vue'),
      meta: { requiresAuth: true, roles: ['admin'], titre: 'Utilisateurs' },
    },
    {
      path: '/admin/utilisateurs/:id',
      name: 'admin-utilisateur',
      component: () => import('@/views/AdminUtilisateurDetailView.vue'),
      meta: { requiresAuth: true, roles: ['admin'], titre: 'Compte utilisateur' },
    },
    {
      path: '/admin/categories',
      name: 'admin-categories',
      component: () => import('@/views/AdminCategoriesView.vue'),
      meta: { requiresAuth: true, roles: ['admin'], titre: 'Catégories' },
    },
    {
      path: '/admin/moderation',
      name: 'admin-moderation',
      component: () => import('@/views/ModerationView.vue'),
      meta: { requiresAuth: true, roles: ['admin'], titre: 'Modération' },
    },
    {
      path: '/profil',
      name: 'profil',
      component: () => import('@/views/ProfilView.vue'),
      meta: { requiresAuth: true, titre: 'Mon profil' },
    },
    {
      path: '/profil/mot-de-passe',
      name: 'mot-de-passe',
      component: () => import('@/views/ChangerMotDePasseView.vue'),
      meta: { requiresAuth: true, titre: 'Changer mon mot de passe' },
    },
    //{
    //  path: '/favoris',
    //  name: 'favoris',
    //  component: () => import('@/views/.vue'),
    //  meta: { requiresAuth: true, titre: 'Mes favoris' },
    //},
    {
      path: '/:cheminInconnu(.*)*',
      name: 'introuvable',
      component: () => import('@/views/PageIntrouvableView.vue'),
      meta: { titre: 'Page introuvable' },
    },
  ],
})

let sessionRestauree = false

router.beforeEach(async (to) => {
  const auth = useAuthStore()
  if (!sessionRestauree) {
    sessionRestauree = true
    await auth.restaurerSession()
  }
  // Les pages de connexion et d’inscription sont réservées aux visiteurs.
  if (to.meta.visiteur && auth.estConnecte) return auth.accueil
  if (to.meta.requiresAuth && !auth.estConnecte) return { name: 'connexion', query: { redirection: to.fullPath } }
  if (to.meta.roles && !to.meta.roles.includes(auth.role)) return auth.accueil
})

router.afterEach((to) => {
  document.title = `${to.meta.titre} · Gestion de rendez-vous`
})

export default router
