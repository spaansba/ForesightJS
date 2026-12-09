import { ForesightManager } from "js.foresight"
import type { ForesightOptions, ForesightRegisterResult } from "js.foresight"

/**
 * Escape hatch for options that can't be expressed as data attributes
 * (custom callbacks, `meta`). Thin wrapper over
 * `ForesightManager.instance.register` for use in `<script>` tags.
 */
export const registerForesight = (
  target: string | Element,
  options: ForesightOptions
): ForesightRegisterResult[] =>
  typeof target === "string"
    ? ForesightManager.instance.register({ element: document.querySelectorAll(target), ...options })
    : [ForesightManager.instance.register({ element: target, ...options })]
