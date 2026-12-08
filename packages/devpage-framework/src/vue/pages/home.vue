<script setup lang="ts">
import { computed, ref } from "vue"
import { demoState } from "../../shared/demo"
import {
  DATA_PAGES,
  IMAGES,
  formatTime,
  imageQuery,
  imageRows,
  pageQuery,
  type DemoImage,
} from "../../shared/home"
import DemoButton from "../DemoButton.vue"
import Rows from "../Rows.vue"
import { useStore } from "../useStore"

const state = useStore(demoState)
const pages = useStore(pageQuery.store)
const images = useStore(imageQuery.store)
const activeSlug = ref<string>()
const selectedImage = ref<DemoImage>()

const page = computed(() =>
  activeSlug.value ? pageQuery.select(pages.value, activeSlug.value) : undefined
)
const imageUrl = computed(
  () => selectedImage.value && imageQuery.select(images.value, selectedImage.value).data?.url
)

const openPage = (slug: string) => {
  activeSlug.value = slug
  pageQuery.prefetch(slug)
}

const openImage = async (image: DemoImage) => {
  await imageQuery.fetch(image)
  selectedImage.value = image
}
</script>

<template>
  <main class="page">
    <h1 class="page-title">Data prefetching</h1>
    <nav class="flex gap-3">
      <button
        v-for="{ slug, label } in DATA_PAGES"
        :key="slug"
        v-foresight="{
          callback: () => pageQuery.prefetch(slug),
          name: slug,
          hitSlop: 20,
          reactivateAfter: state.reactivateAfter,
        }"
        type="button"
        :class="['btn px-5 py-3 text-sm', { 'btn-active': activeSlug === slug }]"
        @click="openPage(slug)"
      >
        {{ label }}
      </button>
    </nav>

    <p v-if="page?.isFetching && !page.data" class="panel text-xs font-mono text-gray-400">
      Loading data...
    </p>
    <section v-if="page?.data" class="panel">
      <div class="page-header">
        <h2 class="font-semibold">{{ page.data.title }}</h2>
        <span v-if="page.isFetching" class="text-xs text-gray-400">refetching...</span>
      </div>
      <p class="text-sm text-gray-700">{{ page.data.description }}</p>
      <div class="grid grid-cols-3 gap-4">
        <div v-for="stat in page.data.stats" :key="stat.label" class="border border-gray-200 p-3">
          <div class="text-xs text-gray-500">{{ stat.label }}</div>
          <div class="text-sm font-medium">{{ stat.value }}</div>
        </div>
      </div>
      <p class="text-xs text-gray-400 font-mono">
        fetched at {{ formatTime(page.data.fetchedAt) }}
      </p>
    </section>

    <h2 class="section-title">Images</h2>
    <div class="cards">
      <article v-for="image in IMAGES" :key="image.id" class="card">
        <DemoButton
          :button="{
            className: 'w-56 p-3 border border-gray-300 bg-white',
            label: image.name,
            options: {
              name: image.name,
              reactivateAfter: state.reactivateAfter,
              callback: () => imageQuery.prefetch(image),
            },
          }"
          @click="openImage(image)"
        />
        <Rows :rows="imageRows(imageQuery.select(images, image))" />
      </article>
    </div>
    <section v-if="selectedImage && imageUrl" class="panel">
      <h3 class="font-semibold">{{ selectedImage.name }}</h3>
      <img :src="imageUrl" :alt="selectedImage.name" class="w-full h-96 object-cover" />
    </section>
  </main>
</template>
