import { ChangeDetectionStrategy, Component, computed, signal } from "@angular/core"
import { ForesightDirective } from "@foresightjs/angular"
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
import { DemoButtonComponent, RowsComponent, injectStore } from "../ui"

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ForesightDirective, DemoButtonComponent, RowsComponent],
  template: `
    <main class="page">
      <h1 class="page-title">Data prefetching</h1>
      <nav class="flex gap-3">
        @for (dataPage of dataPages; track dataPage.slug) {
          <button
            type="button"
            [fsForesight]="{
              callback: prefetchPage(dataPage.slug),
              name: dataPage.slug,
              hitSlop: 20,
              reactivateAfter: state().reactivateAfter,
            }"
            class="btn px-5 py-3 text-sm"
            [class.btn-active]="activeSlug() === dataPage.slug"
            (click)="openPage(dataPage.slug)"
          >
            {{ dataPage.label }}
          </button>
        }
      </nav>

      @let current = page();
      @if (current?.isFetching && !current?.data) {
        <p class="panel text-xs font-mono text-gray-400">Loading data...</p>
      }
      @if (current?.data; as data) {
        <section class="panel">
          <div class="page-header">
            <h2 class="font-semibold">{{ data.title }}</h2>
            @if (current?.isFetching) {
              <span class="text-xs text-gray-400">refetching...</span>
            }
          </div>
          <p class="text-sm text-gray-700">{{ data.description }}</p>
          <div class="grid grid-cols-3 gap-4">
            @for (stat of data.stats; track stat.label) {
              <div class="border border-gray-200 p-3">
                <div class="text-xs text-gray-500">{{ stat.label }}</div>
                <div class="text-sm font-medium">{{ stat.value }}</div>
              </div>
            }
          </div>
          <p class="text-xs text-gray-400 font-mono">fetched at {{ formatTime(data.fetchedAt) }}</p>
        </section>
      }

      <h2 class="section-title">Images</h2>
      <div class="cards">
        @for (image of images; track image.id) {
          <article class="card">
            <app-demo-button
              [button]="{
                className: 'w-56 p-3 border border-gray-300 bg-white',
                label: image.name,
                options: {
                  name: image.name,
                  reactivateAfter: state().reactivateAfter,
                  callback: prefetchImage(image),
                },
              }"
              (click)="openImage(image)"
            />
            <app-rows [rows]="imageRows(imageQuery.select(imageStore(), image))" />
          </article>
        }
      </div>
      @if (selectedImage(); as image) {
        @if (imageUrl(); as url) {
          <section class="panel">
            <h3 class="font-semibold">{{ image.name }}</h3>
            <img [src]="url" [alt]="image.name" class="w-full h-96 object-cover" />
          </section>
        }
      }
    </main>
  `,
})
export class HomePage {
  protected readonly dataPages = DATA_PAGES
  protected readonly images = IMAGES
  protected readonly imageQuery = imageQuery
  protected readonly imageRows = imageRows
  protected readonly formatTime = formatTime

  protected readonly state = injectStore(demoState)
  private readonly pageStore = injectStore(pageQuery.store)
  protected readonly imageStore = injectStore(imageQuery.store)
  protected readonly activeSlug = signal<string | undefined>(undefined)
  protected readonly selectedImage = signal<DemoImage | undefined>(undefined)

  protected readonly page = computed(() => {
    const slug = this.activeSlug()

    return slug ? pageQuery.select(this.pageStore(), slug) : undefined
  })

  protected readonly imageUrl = computed(() => {
    const image = this.selectedImage()

    return image && imageQuery.select(this.imageStore(), image).data?.url
  })

  protected readonly prefetchPage = (slug: string) => () => pageQuery.prefetch(slug)
  protected readonly prefetchImage = (image: DemoImage) => () => imageQuery.prefetch(image)

  protected openPage(slug: string) {
    this.activeSlug.set(slug)
    pageQuery.prefetch(slug)
  }

  protected async openImage(image: DemoImage) {
    await imageQuery.fetch(image)
    this.selectedImage.set(image)
  }
}
