import type { Type } from "@angular/core"
import type { Routes } from "@angular/router"
import { PAGES, type PageId } from "../shared/pages"

export const routeImports: Record<PageId, () => Promise<Type<unknown>>> = {
  home: () => import("./pages/home.page").then(m => m.HomePage),
  elements: () => import("./pages/elements.page").then(m => m.ElementsPage),
  mass: () => import("./pages/mass.page").then(m => m.MassPage),
  events: () => import("./pages/events.page").then(m => m.EventsPage),
  extras: () => import("./pages/extras.page").then(m => m.ExtrasPage),
}

export const routes: Routes = PAGES.map(page => ({
  path: page.path.slice(1),
  loadComponent: routeImports[page.id],
}))
