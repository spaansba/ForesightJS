import { useState } from "react"
import { Foresight } from "@foresightjs/react"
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
import { DemoButton, Rows, useStore } from "../ui"

const Home = () => {
  const { reactivateAfter } = useStore(demoState)
  const pages = useStore(pageQuery.store)
  const images = useStore(imageQuery.store)
  const [activeSlug, setActiveSlug] = useState<string>()
  const [selectedImage, setSelectedImage] = useState<DemoImage>()

  const page = activeSlug ? pageQuery.select(pages, activeSlug) : undefined
  const imageUrl = selectedImage && imageQuery.select(images, selectedImage).data?.url

  return (
    <main className="page">
      <h1 className="page-title">Data prefetching</h1>
      <nav className="flex gap-3">
        {DATA_PAGES.map(({ slug, label }) => (
          <Foresight<HTMLButtonElement>
            key={slug}
            foresightName={slug}
            hitSlop={20}
            reactivateAfter={reactivateAfter}
            callback={() => pageQuery.prefetch(slug)}
          >
            {({ elementRef }) => (
              <button
                ref={elementRef}
                type="button"
                className={`btn px-5 py-3 text-sm ${activeSlug === slug ? "btn-active" : ""}`}
                onClick={() => {
                  setActiveSlug(slug)
                  pageQuery.prefetch(slug)
                }}
              >
                {label}
              </button>
            )}
          </Foresight>
        ))}
      </nav>

      {page?.isFetching && !page.data && (
        <p className="panel text-xs font-mono text-gray-400">Loading data...</p>
      )}
      {page?.data && (
        <section className="panel">
          <div className="page-header">
            <h2 className="font-semibold">{page.data.title}</h2>
            {page.isFetching && <span className="text-xs text-gray-400">refetching...</span>}
          </div>
          <p className="text-sm text-gray-700">{page.data.description}</p>
          <div className="grid grid-cols-3 gap-4">
            {page.data.stats.map(stat => (
              <div key={stat.label} className="border border-gray-200 p-3">
                <div className="text-xs text-gray-500">{stat.label}</div>
                <div className="text-sm font-medium">{stat.value}</div>
              </div>
            ))}
          </div>
          <p className="text-xs text-gray-400 font-mono">
            fetched at {formatTime(page.data.fetchedAt)}
          </p>
        </section>
      )}

      <h2 className="section-title">Images</h2>
      <div className="cards">
        {IMAGES.map(image => (
          <article key={image.id} className="card">
            <DemoButton
              button={{
                className: "w-56 p-3 border border-gray-300 bg-white",
                label: image.name,
                options: {
                  name: image.name,
                  reactivateAfter,
                  callback: () => imageQuery.prefetch(image),
                },
              }}
              onClick={async () => {
                await imageQuery.fetch(image)
                setSelectedImage(image)
              }}
            />
            <Rows rows={imageRows(imageQuery.select(images, image))} />
          </article>
        ))}
      </div>
      {selectedImage && imageUrl && (
        <section className="panel">
          <h3 className="font-semibold">{selectedImage.name}</h3>
          <img src={imageUrl} alt={selectedImage.name} className="w-full h-96 object-cover" />
        </section>
      )}
    </main>
  )
}

export default Home
