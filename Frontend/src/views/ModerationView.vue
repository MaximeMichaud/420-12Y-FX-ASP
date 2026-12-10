<script setup>
import { onMounted, ref } from 'vue'
import { useAdminStore } from '@/stores/admin'
import { lireErreur } from '@/utils/erreurs'
import { formaterDateHeure } from '@/utils/horaires'
import { formaterPrix } from '@/utils/validation'

const ONGLETS = [
  { cle: 'services', libelle: 'Services' },
  { cle: 'avis', libelle: 'Avis' },
]

const admin = useAdminStore()
const onglet = ref('services')
const chargement = ref(true)
const message = ref('')
const succes = ref('')

onMounted(async () => {
  try {
    await Promise.all([admin.listerServices(), admin.listerAvis()])
  } catch (erreur) {
    message.value = lireErreur(erreur).message
  } finally {
    chargement.value = false
  }
})

// Désactiver ou réactiver : rien n’est supprimé, et le texte d’un avis n’est jamais réécrit.
async function changer(action, texteSucces) {
  message.value = ''
  succes.value = ''
  try {
    await action()
    succes.value = texteSucces
  } catch (erreur) {
    message.value = lireErreur(erreur).message
  }
}

const changerService = (service) =>
  changer(() => admin.changerService(service.id, !service.actif), `Le service « ${service.nom} » est ${service.actif ? 'désactivé' : 'réactivé'}.`)

const changerAvis = (avis) =>
  changer(() => admin.changerAvis(avis.id, !avis.actif), `L’avis sur « ${avis.rendezVous.service.nom} » est ${avis.actif ? 'désactivé' : 'réactivé'}.`)
</script>

<template>
  <main class="container py-5">
    <h1 class="h3 mb-3">Modération</h1>
    <div class="d-flex flex-wrap gap-2 mb-3">
      <button
        v-for="{ cle, libelle } in ONGLETS"
        :key="cle"
        type="button"
        class="btn btn-sm"
        :class="cle === onglet ? 'btn-primary' : 'btn-outline-primary'"
        :aria-pressed="cle === onglet"
        @click="onglet = cle"
      >{{ libelle }}</button>
    </div>

    <div v-if="succes" class="alert alert-success" role="status">{{ succes }}</div>
    <div v-if="message" class="alert alert-danger" role="alert">{{ message }}</div>
    <p v-if="chargement" class="text-body-secondary" role="status">Chargement…</p>

    <template v-else-if="onglet === 'services'">
      <p class="text-body-secondary">Un service désactivé n’est plus listé ni réservable. Ses rendez-vous existants restent.</p>
      <div class="table-responsive position-relative">
        <table class="table table-hover align-middle bg-white">
          <caption class="visually-hidden">Liste des services</caption>
          <thead>
            <tr>
              <th scope="col">Entreprise</th>
              <th scope="col">Service</th>
              <th scope="col">Catégorie</th>
              <th scope="col">Prix</th>
              <th scope="col">Statut</th>
              <th scope="col"><span class="visually-hidden">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="service in admin.services" :key="service.id">
              <td>{{ service.entreprise.nom }}</td>
              <td>{{ service.nom }}</td>
              <td>{{ service.categorie.nom }}</td>
              <td class="text-nowrap">{{ formaterPrix(service.prix) }}</td>
              <td>
                <span class="badge" :class="service.actif ? 'text-bg-success' : 'text-bg-secondary'">{{ service.actif ? 'Actif' : 'Inactif' }}</span>
              </td>
              <td class="text-end">
                <button
                  type="button"
                  class="btn btn-sm"
                  :class="service.actif ? 'btn-outline-danger' : 'btn-outline-success'"
                  :aria-label="`${service.actif ? 'Désactiver' : 'Réactiver'} ${service.nom} de ${service.entreprise.nom}`"
                  @click="changerService(service)"
                >{{ service.actif ? 'Désactiver' : 'Réactiver' }}</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>

    <template v-else>
      <p class="text-body-secondary">Un avis désactivé n’est plus affiché aux clients et ne compte plus dans la moyenne. Son texte est conservé.</p>
      <p v-if="!admin.avis.length" class="text-body-secondary">Aucun avis pour l’instant.</p>
      <div v-else class="table-responsive position-relative">
        <table class="table table-hover align-middle bg-white">
          <caption class="visually-hidden">Liste des avis</caption>
          <thead>
            <tr>
              <th scope="col">Date</th>
              <th scope="col">Service</th>
              <th scope="col">Client</th>
              <th scope="col">Note</th>
              <th scope="col">Commentaire</th>
              <th scope="col">Statut</th>
              <th scope="col"><span class="visually-hidden">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="unAvis in admin.avis" :key="unAvis.id">
              <td>{{ formaterDateHeure(unAvis.createdAt) }}</td>
              <td>{{ unAvis.rendezVous.service.nom }}<div class="small text-body-secondary">{{ unAvis.rendezVous.service.entreprise.nom }}</div></td>
              <td>{{ unAvis.rendezVous.client.prenom }} {{ unAvis.rendezVous.client.nom }}</td>
              <td class="text-nowrap">{{ unAvis.note }} / 5</td>
              <td>{{ unAvis.commentaire }}</td>
              <td>
                <span class="badge" :class="unAvis.actif ? 'text-bg-success' : 'text-bg-secondary'">{{ unAvis.actif ? 'Actif' : 'Inactif' }}</span>
              </td>
              <td class="text-end">
                <button
                  type="button"
                  class="btn btn-sm"
                  :class="unAvis.actif ? 'btn-outline-danger' : 'btn-outline-success'"
                  :aria-label="`${unAvis.actif ? 'Désactiver' : 'Réactiver'} l’avis de ${unAvis.rendezVous.client.prenom} ${unAvis.rendezVous.client.nom} sur ${unAvis.rendezVous.service.nom}`"
                  @click="changerAvis(unAvis)"
                >{{ unAvis.actif ? 'Désactiver' : 'Réactiver' }}</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
  </main>
</template>
