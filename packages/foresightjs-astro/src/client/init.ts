import { ForesightManager, type ForesightRegistration } from "js.foresight"
import { prefetch } from "astro:prefetch"
import type { ForesightClientOptions } from "../types"
import { optionsForAnchor, shouldRegister } from "./attributes"

let initialized = false

export const initForesight = (options: ForesightClientOptions = {}): void => {
  if (initialized || typeof document === "undefined") {
    return
  }

  initialized = true

  const manager = ForesightManager.initialize(options.manager)

  const registrations = new Map<HTMLAnchorElement, ForesightRegistration>()

  const isEligible = (anchor: HTMLAnchorElement): boolean =>
    anchor.origin === location.origin &&
    !anchor.hasAttribute("download") &&
    !(anchor.pathname === location.pathname && anchor.search === location.search) &&
    shouldRegister(anchor, options)

  const syncLinks = () => {
    // The manager parks disconnected elements waiting for a reconnect, but
    // view transitions swap the whole document, so anchors from the previous
    // page never come back. Drop them instead of letting them pile up. Also
    // drop persisted anchors (e.g. transition:persist nav links) that are no
    // longer eligible, such as a link pointing to the page we just navigated to.
    for (const [anchor, registration] of registrations) {
      if (!anchor.isConnected || !isEligible(anchor)) {
        registration.unregister()
        registrations.delete(anchor)
      }
    }

    for (const anchor of document.querySelectorAll<HTMLAnchorElement>("a[href]")) {
      if (manager.registeredElements.has(anchor) || !isEligible(anchor)) {
        continue
      }

      registrations.set(
        anchor,
        manager.register({
          element: anchor,
          callback: () => prefetch(anchor.href),
          ...optionsForAnchor(anchor, options),
        })
      )
    }
  }

  syncLinks()
  document.addEventListener("astro:page-load", syncLinks)

  let scheduled = false

  const observer = new MutationObserver(() => {
    if (scheduled) {
      return
    }

    scheduled = true
    queueMicrotask(() => {
      scheduled = false
      syncLinks()
    })
  })

  observer.observe(document.documentElement, { childList: true, subtree: true })
}
