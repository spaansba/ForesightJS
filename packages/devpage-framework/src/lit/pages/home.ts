import { html, nothing } from "lit"
import { classMap } from "lit/directives/class-map.js"
import { repeat } from "lit/directives/repeat.js"
import { foresight } from "@foresightjs/lit"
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
import { LightElement, StoreController, define } from "../base"
import { rows } from "../ui"

class HomePage extends LightElement {
  static override properties = {
    activeSlug: { state: true },
    selectedImage: { state: true },
  }
  declare activeSlug?: string
  declare selectedImage?: DemoImage

  readonly #demo = new StoreController(this, demoState)
  readonly #pages = new StoreController(this, pageQuery.store)
  readonly #images = new StoreController(this, imageQuery.store)

  #openPage(slug: string) {
    this.activeSlug = slug
    pageQuery.prefetch(slug)
  }

  async #openImage(image: DemoImage) {
    await imageQuery.fetch(image)
    this.selectedImage = image
  }

  override render() {
    const { reactivateAfter } = this.#demo.value
    const page = this.activeSlug ? pageQuery.select(this.#pages.value, this.activeSlug) : undefined
    const imageUrl =
      this.selectedImage && imageQuery.select(this.#images.value, this.selectedImage).data?.url

    return html`
      <main class="page">
        <h1 class="page-title">Data prefetching</h1>
        <nav class="flex gap-3">
          ${repeat(
            DATA_PAGES,
            ({ slug }) => slug,
            ({ slug, label }) => html`
              <button
                type="button"
                class=${classMap({ "btn px-5 py-3 text-sm": true, "btn-active": this.activeSlug === slug })}
                @click=${() => this.#openPage(slug)}
                ${foresight({
                  name: slug,
                  hitSlop: 20,
                  reactivateAfter,
                  callback: () => pageQuery.prefetch(slug),
                })}
              >
                ${label}
              </button>
            `
          )}
        </nav>

        ${
          page?.isFetching && !page.data
            ? html`<p class="panel text-xs font-mono text-gray-400">Loading data...</p>`
            : nothing
        }
        ${
          page?.data
            ? html`
                <section class="panel">
                  <div class="page-header">
                    <h2 class="font-semibold">${page.data.title}</h2>
                    ${page.isFetching ? html`<span class="text-xs text-gray-400">refetching...</span>` : nothing}
                  </div>
                  <p class="text-sm text-gray-700">${page.data.description}</p>
                  <div class="grid grid-cols-3 gap-4">
                    ${page.data.stats.map(
                      stat => html`
                        <div class="border border-gray-200 p-3">
                          <div class="text-xs text-gray-500">${stat.label}</div>
                          <div class="text-sm font-medium">${stat.value}</div>
                        </div>
                      `
                    )}
                  </div>
                  <p class="text-xs text-gray-400 font-mono">
                    fetched at ${formatTime(page.data.fetchedAt)}
                  </p>
                </section>
              `
            : nothing
        }

        <h2 class="section-title">Images</h2>
        <div class="cards">
          ${repeat(
            IMAGES,
            image => image.id,
            image => html`
              <article class="card">
                <lit-demo-button
                  .button=${{
                    className: "w-56 p-3 border border-gray-300 bg-white",
                    label: image.name,
                    options: {
                      name: image.name,
                      reactivateAfter,
                      callback: () => imageQuery.prefetch(image),
                    },
                  }}
                  .onClick=${() => this.#openImage(image)}
                ></lit-demo-button>
                ${rows(imageRows(imageQuery.select(this.#images.value, image)))}
              </article>
            `
          )}
        </div>
        ${
          this.selectedImage && imageUrl
            ? html`
                <section class="panel">
                  <h3 class="font-semibold">${this.selectedImage.name}</h3>
                  <img
                    src=${imageUrl}
                    alt=${this.selectedImage.name}
                    class="w-full h-96 object-cover"
                  />
                </section>
              `
            : nothing
        }
      </main>
    `
  }
}
define("lit-page-home", HomePage)
