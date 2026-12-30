<script lang="ts">
  import { foresight } from "@foresightjs/svelte"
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
  import DemoButton from "../DemoButton.svelte"
  import Rows from "../Rows.svelte"
  import { fromStore } from "../fromStore"

  const demo = fromStore(demoState)
  const pages = fromStore(pageQuery.store)
  const images = fromStore(imageQuery.store)
  let activeSlug = $state<string>()
  let selectedImage = $state<DemoImage>()

  const page = $derived(activeSlug ? pageQuery.select(pages.current, activeSlug) : undefined)
  const imageUrl = $derived(
    selectedImage && imageQuery.select(images.current, selectedImage).data?.url
  )

  const openPage = (slug: string) => {
    activeSlug = slug
    pageQuery.prefetch(slug)
  }

  const openImage = async (image: DemoImage) => {
    await imageQuery.fetch(image)
    selectedImage = image
  }
</script>

<main class="page">
  <h1 class="page-title">Data prefetching</h1>
  <nav class="flex gap-3">
    {#each DATA_PAGES as { slug, label } (slug)}
      <button
        type="button"
        class={["btn px-5 py-3 text-sm", { "btn-active": activeSlug === slug }]}
        onclick={() => openPage(slug)}
        {@attach foresight(() => ({
          name: slug,
          hitSlop: 20,
          reactivateAfter: demo.current.reactivateAfter,
          callback: () => pageQuery.prefetch(slug),
        }))}
      >
        {label}
      </button>
    {/each}
  </nav>

  {#if page?.isFetching && !page.data}
    <p class="panel text-xs font-mono text-gray-400">Loading data...</p>
  {/if}
  {#if page?.data}
    <section class="panel">
      <div class="page-header">
        <h2 class="font-semibold">{page.data.title}</h2>
        {#if page.isFetching}
          <span class="text-xs text-gray-400">refetching...</span>
        {/if}
      </div>
      <p class="text-sm text-gray-700">{page.data.description}</p>
      <div class="grid grid-cols-3 gap-4">
        {#each page.data.stats as stat (stat.label)}
          <div class="border border-gray-200 p-3">
            <div class="text-xs text-gray-500">{stat.label}</div>
            <div class="text-sm font-medium">{stat.value}</div>
          </div>
        {/each}
      </div>
      <p class="text-xs text-gray-400 font-mono">fetched at {formatTime(page.data.fetchedAt)}</p>
    </section>
  {/if}

  <h2 class="section-title">Images</h2>
  <div class="cards">
    {#each IMAGES as image (image.id)}
      <article class="card">
        <DemoButton
          button={{
            className: "w-56 p-3 border border-gray-300 bg-white",
            label: image.name,
            options: {
              name: image.name,
              reactivateAfter: demo.current.reactivateAfter,
              callback: () => imageQuery.prefetch(image),
            },
          }}
          onclick={() => openImage(image)}
        />
        <Rows rows={imageRows(imageQuery.select(images.current, image))} />
      </article>
    {/each}
  </div>
  {#if selectedImage && imageUrl}
    <section class="panel">
      <h3 class="font-semibold">{selectedImage.name}</h3>
      <img src={imageUrl} alt={selectedImage.name} class="w-full h-96 object-cover" />
    </section>
  {/if}
</main>
