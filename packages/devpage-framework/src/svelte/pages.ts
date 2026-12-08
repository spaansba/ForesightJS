export const pages = {
  attachment: {
    path: "/",
    label: "Attachment",
    load: () => import("./pages/Attachment.svelte"),
  },
  useForesight: {
    path: "/use-foresight",
    label: "useForesight",
    load: () => import("./pages/UseForesight.svelte"),
  },
  events: { path: "/events", label: "Events", load: () => import("./pages/Events.svelte") },
  mass: { path: "/mass", label: "Mass test", load: () => import("./pages/Mass.svelte") },
}

export type PageId = keyof typeof pages

export const pageIds = Object.keys(pages) as PageId[]

export const pageFromPath = (path: string): PageId =>
  pageIds.find(id => pages[id].path === path) ?? "attachment"
