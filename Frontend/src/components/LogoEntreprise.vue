<script setup>
import { computed } from 'vue'

// Sans logo, les initiales prennent la même place : la mise en page ne change pas.
const props = defineProps({
  nom: { type: String, required: true },
  logo: { type: String, default: null },
})

const initiales = computed(() => props.nom.split(/\s+/).slice(0, 2).map((mot) => mot[0]).join('').toUpperCase())
</script>

<template>
  <img v-if="logo" :src="`/uploads/logos/${logo}`" :alt="`Logo de ${nom}`" class="logo-entreprise">
  <span v-else class="logo-entreprise" aria-hidden="true">{{ initiales }}</span>
</template>
