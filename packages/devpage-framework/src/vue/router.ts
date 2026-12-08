import { createRouter, createWebHistory } from "vue-router"
import type { Component } from "vue"
import { PAGES, type PageId } from "../shared/pages"

export const routeImports: Record<PageId, () => Promise<{ default: Component }>> = {
  home: () => import("./pages/home.vue"),
  elements: () => import("./pages/elements.vue"),
  mass: () => import("./pages/mass.vue"),
  events: () => import("./pages/events.vue"),
  extras: () => import("./pages/extras.vue"),
}

export default createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: PAGES.map(page => ({ path: page.path, component: routeImports[page.id] })),
})
