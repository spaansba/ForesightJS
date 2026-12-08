<script setup lang="ts">
import { onActivated, ref } from "vue"
import ComponentForms from "./ComponentForms.vue"
import OptionForms from "./OptionForms.vue"

const activations = ref(0)
onActivated(() => activations.value++)
</script>

<template>
  <p class="card-desc">Activated {{ activations }} time(s) without being re-created.</p>
  <div class="cards">
    <OptionForms />
    <ComponentForms />
  </div>
</template>
