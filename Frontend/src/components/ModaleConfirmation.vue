<script setup>
import { nextTick, ref } from 'vue'

defineProps({
  titre: { type: String, required: true },
  libelleConfirmer: { type: String, default: 'Confirmer' },
  // « Annuler » ferme la modale sans rien faire ; « Retour » quand l’action confirmée est elle-même une annulation.
  libelleFermer: { type: String, default: 'Annuler' },
  variante: { type: String, default: 'danger' },
  enCours: Boolean,
})
const emit = defineEmits(['confirmer'])

const ouverte = ref(false)
const boutonAnnuler = ref(null)

async function ouvrir() {
  ouverte.value = true
  // Place le focus dans la modale pour que Tab et Échap fonctionnent tout de suite.
  await nextTick()
  boutonAnnuler.value.focus()
}

function fermer() {
  ouverte.value = false
}

defineExpose({ ouvrir, fermer })
</script>

<template>
  <div v-if="ouverte">
    <div class="modal d-block show" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="modale-titre" @click.self="fermer" @keydown.esc="fermer">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h2 id="modale-titre" class="modal-title h5">{{ titre }}</h2>
            <button type="button" class="btn-close" aria-label="Fermer" @click="fermer"></button>
          </div>
          <div class="modal-body">
            <slot></slot>
          </div>
          <div class="modal-footer">
            <button ref="boutonAnnuler" type="button" class="btn btn-outline-secondary" @click="fermer">{{ libelleFermer }}</button>
            <button type="button" class="btn" :class="`btn-${variante}`" :disabled="enCours" @click="emit('confirmer')">
              {{ libelleConfirmer }}
            </button>
          </div>
        </div>
      </div>
    </div>
    <div class="modal-backdrop show"></div>
  </div>
</template>
