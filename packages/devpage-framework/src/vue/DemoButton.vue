<script setup lang="ts">
import { reactive } from "vue"
import { useForesight } from "@foresightjs/vue"
import { statsRows, type ButtonSpec } from "../shared/demo"
import Rows from "./Rows.vue"

const { button } = defineProps<{ button: ButtonSpec; onClick?: () => void }>()

const foresight = reactive(useForesight(() => button.options))
</script>

<template>
  <button
    :ref="foresight.elementRef"
    type="button"
    :class="['target', button.className]"
    @click="onClick?.()"
  >
    <span :class="button.labelClass">{{ button.label }}</span>
  </button>
  <Rows :rows="statsRows(foresight)" />
</template>
