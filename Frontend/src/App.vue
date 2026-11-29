<script setup>
import BarreNavigation from '@/components/BarreNavigation.vue'
</script>

<template>
  <BarreNavigation />
  <!-- Both registration routes share one view, so each route name gets a fresh instance. -->
  <RouterView :key="$route.name" />
</template>
