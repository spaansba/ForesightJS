<script setup lang="ts">
import { computed } from "vue"
import { demoState, viewSections, type Section } from "../shared/demo"
import DemoButton from "./DemoButton.vue"
import { useStore } from "./useStore"

const { sections } = defineProps<{ sections: Section[] }>()

const state = useStore(demoState)
const views = computed(() => viewSections(sections, state.value))
</script>

<template>
  <section v-for="section in views" :key="section.title" class="section">
    <div class="section-header">
      <h3 class="section-title">{{ section.title }}</h3>
      <button v-if="section.toggle" type="button" class="btn" @click="section.toggle.flip">
        {{ section.toggle.label }}
      </button>
    </div>
    <div class="cards">
      <article
        v-for="card in section.cards"
        :key="card.title"
        :class="['card', { invisible: !card.visible }]"
      >
        <h4 class="card-title">{{ card.title }}</h4>
        <DemoButton v-if="card.mounted" :button="card.button" />
        <div v-else class="slot-empty">unmounted</div>
        <p v-if="card.description" class="card-desc">{{ card.description }}</p>
        <button v-if="card.toggle" type="button" class="btn" @click="card.toggle.flip">
          {{ card.toggle.label }}
        </button>
      </article>
    </div>
  </section>
</template>
