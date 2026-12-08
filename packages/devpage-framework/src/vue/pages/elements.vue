<script setup lang="ts">
import { ELEMENT_SECTIONS } from "../../shared/demo"
import Sections from "../Sections.vue"
</script>

<template>
  <main class="page">
    <Sections :sections="ELEMENT_SECTIONS" />
  </main>
</template>
