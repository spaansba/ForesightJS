export const pages = {
  attachment: { label: "Attachment", load: () => import("./pages/Attachment.svelte") },
  useForesight: { label: "useForesight", load: () => import("./pages/UseForesight.svelte") },
  events: { label: "Events", load: () => import("./pages/Events.svelte") },
  mass: { label: "Mass test", load: () => import("./pages/Mass.svelte") },
}

export type PageId = keyof typeof pages

export const pageIds = Object.keys(pages) as PageId[]
