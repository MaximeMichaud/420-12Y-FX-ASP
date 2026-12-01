<script setup>
import { computed } from 'vue'

const props = defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true },
  type: { type: String, default: 'text' },
  erreur: { type: String, default: '' },
  aide: { type: String, default: '' },
  autocomplete: { type: String, default: 'off' },
  requis: Boolean,
  multiligne: Boolean,
})
const modele = defineModel({ type: String, default: '' })

const descriptions = computed(() => {
  const ids = []
  if (props.aide) ids.push(`${props.id}-aide`)
  if (props.erreur) ids.push(`${props.id}-erreur`)
  return ids.length > 0 ? ids.join(' ') : undefined
})
</script>

<template>
  <div class="mb-3">
    <label :for="id" class="form-label">
      {{ label }}<span v-if="requis" class="text-danger" aria-hidden="true"> *</span>
    </label>
    <textarea
      v-if="multiligne"
      :id="id"
      v-model="modele"
      class="form-control"
      :class="{ 'is-invalid': erreur }"
      rows="3"
      :aria-invalid="erreur ? 'true' : undefined"
      :aria-describedby="descriptions"
    ></textarea>
    <input
      v-else
      :id="id"
      v-model="modele"
      :type="type"
      class="form-control"
      :class="{ 'is-invalid': erreur }"
      :autocomplete="autocomplete"
      :required="requis"
      :aria-invalid="erreur ? 'true' : undefined"
      :aria-describedby="descriptions"
    >
    <div v-if="aide" :id="`${id}-aide`" class="form-text">{{ aide }}</div>
    <div v-if="erreur" :id="`${id}-erreur`" class="invalid-feedback">{{ erreur }}</div>
  </div>
</template>
