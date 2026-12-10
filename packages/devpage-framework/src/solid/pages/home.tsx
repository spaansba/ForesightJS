/** @jsxImportSource @solidjs/web */
import { createMemo, createSignal, For, Show } from "solid-js"
import { foresight } from "@foresightjs/solid"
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
import DemoButton from "../DemoButton"
import Rows from "../Rows"
import { fromStore } from "../fromStore"

const HomePage = () => {
  const demo = fromStore(demoState)
  const pages = fromStore(pageQuery.store)
  const images = fromStore(imageQuery.store)
  const [activeSlug, setActiveSlug] = createSignal<string>()
  const [selectedImage, setSelectedImage] = createSignal<DemoImage>()

  const page = createMemo(() => {
    const slug = activeSlug()

    return slug ? pageQuery.select(pages(), slug) : undefined
  })

  const selected = createMemo(() => {
    const image = selectedImage()
    const url = image && imageQuery.select(images(), image).data?.url

    return image && url ? { name: image.name, url } : undefined
  })

  const openPage = (slug: string) => {
    setActiveSlug(slug)
    pageQuery.prefetch(slug)
  }

  const openImage = async (image: DemoImage) => {
    await imageQuery.fetch(image)
    setSelectedImage(image)
  }

  return (
    <main class="page">
      <h1 class="page-title">Data prefetching</h1>
      <nav class="flex gap-3">
        <For each={DATA_PAGES}>
          {({ slug, label }) => (
            <button
              type="button"
              class={["btn px-5 py-3 text-sm", { "btn-active": activeSlug() === slug }]}
              onClick={() => openPage(slug)}
              ref={foresight(() => ({
                name: slug,
                hitSlop: 20,
                reactivateAfter: demo().reactivateAfter,
                callback: () => pageQuery.prefetch(slug),
              }))}
            >
              {label}
            </button>
          )}
        </For>
      </nav>

      <Show when={page()?.isFetching && !page()?.data}>
        <p class="panel text-xs font-mono text-gray-400">Loading data...</p>
      </Show>
      <Show when={page()?.data}>
        {data => (
          <section class="panel">
            <div class="page-header">
              <h2 class="font-semibold">{data().title}</h2>
              <Show when={page()?.isFetching}>
                <span class="text-xs text-gray-400">refetching...</span>
              </Show>
            </div>
            <p class="text-sm text-gray-700">{data().description}</p>
            <div class="grid grid-cols-3 gap-4">
              <For each={data().stats} keyed={stat => stat.label}>
                {stat => (
                  <div class="border border-gray-200 p-3">
                    <div class="text-xs text-gray-500">{stat().label}</div>
                    <div class="text-sm font-medium">{stat().value}</div>
                  </div>
                )}
              </For>
            </div>
            <p class="text-xs text-gray-400 font-mono">fetched at {formatTime(data().fetchedAt)}</p>
          </section>
        )}
      </Show>

      <h2 class="section-title">Images</h2>
      <div class="cards">
        <For each={IMAGES}>
          {image => (
            <article class="card">
              <DemoButton
                button={{
                  className: "w-56 p-3 border border-gray-300 bg-white",
                  label: image.name,
                  options: {
                    name: image.name,
                    reactivateAfter: demo().reactivateAfter,
                    callback: () => imageQuery.prefetch(image),
                  },
                }}
                onClick={() => openImage(image)}
              />
              <Rows rows={imageRows(imageQuery.select(images(), image))} />
            </article>
          )}
        </For>
      </div>
      <Show when={selected()}>
        {image => (
          <section class="panel">
            <h3 class="font-semibold">{image().name}</h3>
            <img src={image().url} alt={image().name} class="w-full h-96 object-cover" />
          </section>
        )}
      </Show>
    </main>
  )
}

export default HomePage
