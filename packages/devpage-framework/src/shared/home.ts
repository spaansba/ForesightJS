import { sleep, type Row } from "./demo"
import { createStore } from "./store"

export type QueryState<T> = {
  data: T | undefined
  isFetching: boolean
  isStale: boolean
  updatedAt: number
  fetchCount: number
}

const IDLE: QueryState<never> = {
  data: undefined,
  isFetching: false,
  isStale: false,
  updatedAt: 0,
  fetchCount: 0,
}

const defineQuery = <Arg, T>({
  key,
  load,
  staleTime = 0,
}: {
  key: (arg: Arg) => string
  load: (arg: Arg, fetchCount: number) => Promise<T>
  staleTime?: number
}) => {
  const store = createStore<Record<string, QueryState<T>>>({})
  const inflight = new Map<string, Promise<T>>()
  const staleTimers = new Map<string, ReturnType<typeof setTimeout>>()

  const select = (all: Record<string, QueryState<T>>, arg: Arg): QueryState<T> =>
    all[key(arg)] ?? IDLE

  const patch = (k: string, next: Partial<QueryState<T>>) =>
    store.set({ [k]: { ...(store.get()[k] ?? IDLE), ...next } })

  const fetchQuery = (arg: Arg): Promise<T> => {
    const k = key(arg)
    const current = select(store.get(), arg)
    if (current.data !== undefined && Date.now() - current.updatedAt < staleTime) {
      return Promise.resolve(current.data)
    }

    const pending = inflight.get(k)
    if (pending) {
      return pending
    }

    patch(k, { isFetching: true })
    const promise = load(arg, current.fetchCount)
      .then(data => {
        patch(k, {
          data,
          isStale: false,
          updatedAt: Date.now(),
          fetchCount: current.fetchCount + 1,
        })
        clearTimeout(staleTimers.get(k))
        staleTimers.set(
          k,
          setTimeout(() => patch(k, { isStale: true }), staleTime)
        )

        return data
      })
      .finally(() => {
        inflight.delete(k)
        patch(k, { isFetching: false })
      })
    inflight.set(k, promise)

    return promise
  }

  return {
    store,
    select,
    fetch: fetchQuery,
    prefetch: (arg: Arg) => void fetchQuery(arg).catch(() => {}),
  }
}

type PageData = {
  title: string
  description: string
  stats: { label: string; value: string }[]
  fetchedAt: number
}

export const DATA_PAGES = [
  { slug: "about", label: "About" },
  { slug: "contact", label: "Contact" },
  { slug: "pricing", label: "Pricing" },
] as const

export const pageQuery = defineQuery({
  key: (slug: string) => slug,
  load: async (slug): Promise<PageData> => {
    const response = await fetch(`/api/${slug}.json`)
    if (!response.ok) {
      throw new Error(`Failed to fetch page: ${slug} (${response.status})`)
    }

    return { ...(await response.json()), fetchedAt: Date.now() }
  },
})

export const formatTime = (timestamp: number) => new Date(timestamp).toLocaleTimeString()

const pexels = (path: string) =>
  `https://images.pexels.com/photos/${path}?auto=compress&cs=tinysrgb&w=800&h=600&fit=crop`

export const IMAGES = [
  {
    id: "mountains",
    name: "Mountains",
    urls: [pexels("346529/pexels-photo-346529.jpeg"), pexels("417074/pexels-photo-417074.jpeg")],
  },
  {
    id: "ocean",
    name: "Ocean",
    urls: [pexels("416676/pexels-photo-416676.jpeg"), pexels("1032650/pexels-photo-1032650.jpeg")],
  },
  {
    id: "forest",
    name: "Forest",
    urls: [
      pexels("147411/italy-mountains-dawn-daybreak-147411.jpeg"),
      pexels("326055/pexels-photo-326055.jpeg"),
    ],
  },
  {
    id: "city",
    name: "City",
    urls: [pexels("466685/pexels-photo-466685.jpeg"), pexels("378570/pexels-photo-378570.jpeg")],
  },
] as const

export type DemoImage = (typeof IMAGES)[number]

export const imageQuery = defineQuery({
  key: (image: DemoImage) => image.id,
  staleTime: 3000,
  load: async (image, fetchCount) => {
    const index = fetchCount % 2
    const blob = await (await fetch(image.urls[index])).blob()
    await sleep(400)

    return { url: URL.createObjectURL(blob), fromUrl: index === 0 ? "first" : "second" }
  },
})

export const imageRows = (state: QueryState<{ fromUrl: string }>): Row[] => {
  const hasData = state.data !== undefined

  return [
    { label: "fetching", value: String(state.isFetching), on: state.isFetching },
    {
      label: "refetching",
      value: String(state.isFetching && hasData),
      on: state.isFetching && hasData,
    },
    { label: "stale", value: String(state.isStale), on: state.isStale },
    { label: "hasData", value: String(hasData), on: hasData },
    { label: "fromUrl", value: state.data?.fromUrl ?? "none", on: hasData },
  ]
}
