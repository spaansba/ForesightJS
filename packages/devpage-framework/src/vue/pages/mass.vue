<script setup lang="ts">
import { ref } from "vue"
import { Foresight } from "@foresightjs/vue"
import { clampCount } from "../../shared/demo"

const resetKey = ref(0)
const hitCount = ref(0)
const count = ref(1000)

const onHit = () => hitCount.value++

const resetTest = () => {
  resetKey.value++
  hitCount.value = 0
}
</script>

<template>
  <main class="page">
    <div class="page-header">
      <div>
        <h1 class="page-title">Mass performance test</h1>
        <p class="page-intro">
          {{ count.toLocaleString() }} registered elements. Hover to trigger callbacks.
        </p>
      </div>
      <div class="flex items-center gap-4 text-xs">
        <span class="font-mono">{{ hitCount }} hits</span>
        <label class="flex items-center gap-2">
          Count
          <input
            type="number"
            min="1"
            max="10000"
            class="input"
            :value="count"
            @input="count = clampCount(Number(($event.target as HTMLInputElement).value))"
          />
        </label>
        <button type="button" class="btn" @click="resetTest">Reset test</button>
      </div>
    </div>
    <div :key="resetKey" class="flex flex-wrap gap-1">
      <Foresight
        v-for="i in count"
        :key="i"
        :hit-slop="0"
        :callback="onHit"
        #default="{ elementRef, status }"
      >
        <button
          :ref="elementRef"
          type="button"
          :class="[
            'flex items-center justify-center size-10 text-xs font-medium border',
            status !== 'idle'
              ? 'bg-emerald-500 text-white border-emerald-600'
              : 'bg-white text-gray-700 border-gray-300',
          ]"
        >
          {{ i - 1 }}
        </button>
      </Foresight>
    </div>
  </main>
</template>
