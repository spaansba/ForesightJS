<script setup lang="ts">
import { defineComponent, h } from "vue"
import { Foresight } from "@foresightjs/vue"
import { statsRows } from "../../shared/demo"
import Rows from "../Rows.vue"

const ChildButton = defineComponent({
  setup:
    (_, { slots }) =>
    () =>
      h("button", { type: "button" }, slots.default?.()),
})
</script>

<template>
  <article class="card">
    <h4 class="card-title">as="button"</h4>
    <Foresight
      as="button"
      type="button"
      foresight-name="as-button"
      :callback="() => {}"
      class="target size-40 bg-sky-200"
      #default="{ hitCount }"
    >
      as-button (hits: {{ hitCount }})
    </Foresight>
  </article>
  <article class="card">
    <h4 class="card-title">Render prop</h4>
    <Foresight
      foresight-name="render-prop"
      :callback="() => {}"
      #default="{ elementRef, ...state }"
    >
      <button :ref="elementRef" type="button" class="target size-40 bg-sky-200">render-prop</button>
      <Rows :rows="statsRows(state)" />
    </Foresight>
  </article>
  <article class="card">
    <h4 class="card-title">as=component</h4>
    <Foresight
      :as="ChildButton"
      foresight-name="as-component"
      :callback="() => {}"
      class="target size-40 bg-sky-200"
      #default="{ hitCount }"
    >
      as-component (hits: {{ hitCount }})
    </Foresight>
  </article>
</template>
