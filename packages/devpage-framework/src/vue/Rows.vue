<script setup lang="ts">
import type { Row } from "../shared/demo"

defineProps<{ rows: Row[] }>()
</script>

<template>
  <dl class="rows">
    <div v-for="row in rows" :key="row.label">
      <dt>{{ row.label }}</dt>
      <dd :class="{ on: row.on }">{{ row.value }}</dd>
    </div>
  </dl>
</template>
