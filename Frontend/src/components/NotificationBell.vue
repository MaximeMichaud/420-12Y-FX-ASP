<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { useNotificationsStore } from '@/stores/notifications'
import { formaterDateHeure } from '@/utils/horaires'

const notifications = useNotificationsStore()
const ouverte = ref(false)

// La cloche existe seulement quand on est connecté : elle suit les notifications tant qu’elle est affichée.
onMounted(notifications.suivre)
onUnmounted(notifications.arreter)
</script>

<template>
  <div class="position-relative">
    <button
      type="button"
      class="btn btn-outline-light btn-sm text-nowrap"
      aria-controls="liste-notifications"
      :aria-expanded="ouverte"
      :aria-label="`Notifications : ${notifications.nonLues} non lues`"
      @click="ouverte = !ouverte"
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true">
        <path d="M8 16a2 2 0 0 0 2-2H6a2 2 0 0 0 2 2m.995-14.901a1 1 0 1 0-1.99 0A5 5 0 0 0 3 6c0 1.098-.5 6-2 7h14c-1.5-1-2-5.902-2-7 0-2.42-1.72-4.44-4.005-4.901" />
      </svg>
      <span v-if="notifications.nonLues" class="badge text-bg-warning ms-1">{{ notifications.nonLues }}</span>
    </button>
    <!-- data-bs-theme="light" : la barre est sombre, la liste garde les couleurs claires de la page. -->
    <div v-if="ouverte" id="liste-notifications" class="card liste-notifications" data-bs-theme="light">
      <div class="card-header d-flex align-items-center justify-content-between gap-2">
        <span class="fw-semibold">Notifications</span>
        <button v-if="notifications.nonLues" type="button" class="btn btn-link btn-sm p-0 text-nowrap" @click="notifications.toutMarquer()">
          Tout marquer comme lu
        </button>
      </div>
      <p v-if="!notifications.liste.length" class="card-body text-body-secondary mb-0">Aucune notification.</p>
      <ul v-else class="list-group list-group-flush">
        <li v-for="notification in notifications.liste" :key="notification.id" class="list-group-item" :class="{ 'fw-semibold': !notification.lue }">
          <div>{{ notification.message }}</div>
          <div class="d-flex align-items-center justify-content-between gap-2 small fw-normal">
            <span class="text-body-secondary">{{ formaterDateHeure(notification.createdAt) }}</span>
            <button v-if="!notification.lue" type="button" class="btn btn-link btn-sm p-0 text-nowrap" @click="notifications.marquerLue(notification.id)">
              Marquer comme lue
            </button>
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>
