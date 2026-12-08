<script setup lang="ts">
import { ref } from "vue"
import { Foresight } from "@foresightjs/vue"
import { demoState } from "../../shared/demo"
import ComponentForms from "../extras/ComponentForms.vue"
import KeepAliveTarget from "../extras/KeepAliveTarget.vue"
import OptionForms from "../extras/OptionForms.vue"
import DemoButton from "../DemoButton.vue"
import { useStore } from "../useStore"

const state = useStore(demoState)
const directiveEnabled = ref(true)
const tasks = ref([1, 2, 3])
const keepAliveShown = ref(true)
const teleported = ref(false)

const addTask = () => (tasks.value = [...tasks.value, (tasks.value.at(-1) ?? 0) + 1])
const removeTask = () => (tasks.value = tasks.value.slice(0, -1))
</script>

<template>
  <main class="page">
    <h1 class="page-title">Vue specific</h1>
    <p class="page-intro">
      The shared pages use <code>useForesight</code> with a getter. These cover the rest.
    </p>

    <section class="section">
      <div class="section-header"><h3 class="section-title">v-foresight</h3></div>
      <div class="cards">
        <article class="card">
          <h4 class="card-title">Function value</h4>
          <button v-foresight="() => {}" type="button" class="target size-40 bg-blue-200">
            callback only
          </button>
        </article>
        <article class="card">
          <h4 class="card-title">Options value</h4>
          <button
            v-foresight="{
              callback: () => {},
              name: 'directive-options',
              hitSlop: { top: 20, bottom: 40, left: 20, right: 20 },
              reactivateAfter: state.reactivateAfter,
            }"
            type="button"
            class="target size-40 bg-green-200"
          >
            asymmetric hitSlop
          </button>
        </article>
        <article class="card">
          <h4 class="card-title">Reactive enabled</h4>
          <button
            v-foresight="{
              callback: () => {},
              name: 'directive-enabled',
              enabled: directiveEnabled,
            }"
            type="button"
            :class="[
              'target size-40',
              directiveEnabled ? 'bg-teal-200' : 'bg-gray-300 text-gray-500',
            ]"
          >
            {{ directiveEnabled ? "enabled" : "disabled" }}
          </button>
          <button type="button" class="btn" @click="directiveEnabled = !directiveEnabled">
            enabled: {{ directiveEnabled ? "on" : "off" }}
          </button>
        </article>
      </div>
    </section>

    <section class="section">
      <div class="section-header"><h3 class="section-title">useForesight option forms</h3></div>
      <div class="cards"><OptionForms /></div>
    </section>

    <section class="section">
      <div class="section-header"><h3 class="section-title">&lt;Foresight&gt; component</h3></div>
      <div class="cards"><ComponentForms /></div>
    </section>

    <section class="section">
      <div class="section-header">
        <h3 class="section-title">Keyed v-for of &lt;Foresight&gt;</h3>
        <div class="flex gap-2">
          <button type="button" class="btn" @click="addTask">add</button>
          <button type="button" class="btn" @click="removeTask">remove</button>
        </div>
      </div>
      <div class="flex flex-wrap gap-3">
        <Foresight
          v-for="task in tasks"
          :key="task"
          as="button"
          type="button"
          :foresight-name="`task-${task}`"
          :callback="() => {}"
          class="target size-20 bg-gray-200"
          #default="{ hitCount }"
        >
          task {{ task }} ({{ hitCount }})
        </Foresight>
      </div>
    </section>

    <section class="section">
      <div class="section-header">
        <h3 class="section-title">KeepAlive</h3>
        <button type="button" class="btn" @click="keepAliveShown = !keepAliveShown">
          active: {{ keepAliveShown ? "on" : "off" }}
        </button>
      </div>
      <p class="page-intro mb-4">
        Deactivating detaches the DOM and parks the elements. Reactivating resumes them, hits keep
        counting.
      </p>
      <KeepAlive>
        <KeepAliveTarget v-if="keepAliveShown" />
        <p v-else class="card-desc">Deactivated (cached, DOM detached).</p>
      </KeepAlive>
    </section>

    <section class="section">
      <div class="section-header">
        <h3 class="section-title">Teleport</h3>
        <button type="button" class="btn" @click="teleported = !teleported">
          teleported: {{ teleported ? "on" : "off" }}
        </button>
      </div>
      <div class="grid grid-cols-2 gap-6">
        <div id="teleport-dest" class="border border-dashed border-gray-300 p-4 min-h-72">
          <p class="card-desc mb-3">Teleport container</p>
        </div>
        <div class="border border-dashed border-gray-300 p-4 min-h-72">
          <p class="card-desc mb-3">Inline slot</p>
          <Teleport defer to="#teleport-dest" :disabled="!teleported">
            <article class="card">
              <DemoButton
                :button="{
                  className: 'size-40 bg-teal-200',
                  label: 'teleport-target',
                  options: { name: 'teleport-target', callback: () => {} },
                }"
              />
            </article>
          </Teleport>
        </div>
      </div>
    </section>
  </main>
</template>
