<script setup>
import BarreNavigation from '@/components/BarreNavigation.vue'
</script>

<template>
  <BarreNavigation />
  <!-- Les deux routes d’inscription utilisent la même vue : la clé donne un formulaire vide à chaque route. -->
  <RouterView :key="$route.name" />
</template>
