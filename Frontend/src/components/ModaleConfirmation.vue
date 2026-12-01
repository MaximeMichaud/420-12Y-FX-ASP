<script setup>
import { onBeforeUnmount, onMounted, ref, useId } from 'vue'
import Modal from 'bootstrap/js/dist/modal'

defineProps({
  titre: { type: String, required: true },
  libelleConfirmer: { type: String, default: 'Confirmer' },
  variante: { type: String, default: 'danger' },
  enCours: Boolean,
})
const emit = defineEmits(['confirmer'])

const id = useId()
const element = ref(null)
// Bootstrap ne donne le rôle dialog qu’à l’ouverture, donc le libellé suit le même état.
const ouverte = ref(false)
let modale = null

onMounted(() => {
  modale = new Modal(element.value)
  element.value.addEventListener('show.bs.modal', () => { ouverte.value = true })
  element.value.addEventListener('hidden.bs.modal', () => { ouverte.value = false })
})

onBeforeUnmount(() => {
  modale?.dispose()
  // Ne laisse pas de fond gris si la page change pendant que la modale est ouverte.
  document.querySelectorAll('.modal-backdrop').forEach((fond) => fond.remove())
  document.body.classList.remove('modal-open')
  document.body.style.removeProperty('overflow')
  document.body.style.removeProperty('padding-right')
})

function fermer() {
  if (!element.value?.classList.contains('show')) return Promise.resolve()
  return new Promise((resolve) => {
    element.value.addEventListener('hidden.bs.modal', resolve, { once: true })
    modale.hide()
  })
}

defineExpose({ ouvrir: () => modale.show(), fermer })
</script>

<template>
  <div ref="element" class="modal fade" tabindex="-1" :aria-labelledby="ouverte ? `${id}-titre` : undefined" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h2 :id="`${id}-titre`" class="modal-title h5">{{ titre }}</h2>
          <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Fermer"></button>
        </div>
        <div class="modal-body">
          <slot></slot>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Annuler</button>
          <button type="button" class="btn" :class="`btn-${variante}`" :disabled="enCours" @click="emit('confirmer')">
            {{ libelleConfirmer }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
