<script setup lang="ts">
import { reactive, shallowRef } from "vue"
import { useForesight, type ForesightRegisterOptionsWithoutElement } from "@foresightjs/vue"
import { demoState, statsRows } from "../../shared/demo"
import Rows from "../Rows.vue"
import { useStore } from "../useStore"

const state = useStore(demoState)

const fixed = reactive(useForesight({ callback: () => {}, name: "fixed-options" }))

const optionsA: ForesightRegisterOptionsWithoutElement = { callback: () => {}, name: "ref-a" }
const optionsB: ForesightRegisterOptionsWithoutElement = { callback: () => {}, name: "ref-b" }
const swappable = shallowRef(optionsA)
const swapped = reactive(useForesight(swappable))

const getter = reactive(
  useForesight(() => ({
    callback: () => {},
    name: "getter",
    reactivateAfter: state.value.reactivateAfter,
  }))
)
</script>

<template>
  <article class="card">
    <h4 class="card-title">Plain object</h4>
    <button :ref="fixed.elementRef" type="button" class="target size-40 bg-blue-200">
      fixed-options
    </button>
    <Rows :rows="statsRows(fixed)" />
  </article>
  <article class="card">
    <h4 class="card-title">Ref</h4>
    <button :ref="swapped.elementRef" type="button" class="target size-40 bg-blue-200">
      {{ swappable.name }}
    </button>
    <Rows :rows="statsRows(swapped)" />
    <button
      type="button"
      class="btn"
      @click="swappable = swappable === optionsA ? optionsB : optionsA"
    >
      swap options
    </button>
  </article>
  <article class="card">
    <h4 class="card-title">Getter</h4>
    <button :ref="getter.elementRef" type="button" class="target size-40 bg-blue-200">
      getter
    </button>
    <Rows :rows="statsRows(getter)" />
    <p class="card-desc">
      Tracks reactivateAfter ({{ state.reactivateAfter }}ms) from the top bar.
    </p>
  </article>
</template>
