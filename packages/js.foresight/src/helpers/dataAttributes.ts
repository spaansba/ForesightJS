import type { ForesightElementState } from "../types/types"

/**
 * Mirror the element's prediction state onto `data-*` attributes via direct DOM
 * mutation, so plain CSS (e.g. `[data-status="succeeded"]`) can style predictions without
 * any subscriber re-render. Controlled globally via the `setDataAttributes`
 * manager setting.
 */
export const applyDataAttributes = (element: Element, state: ForesightElementState): void => {
  element.setAttribute("data-status", state.status)
  element.toggleAttribute("data-active", state.isActive)
}

/** Remove every mirrored attribute from the element (used on unregister). */
export const removeDataAttributes = (element: Element): void => {
  element.removeAttribute("data-status")
  element.removeAttribute("data-active")
}
