import { createRegistration } from "./registration.js"
import type { ForesightOptionsInput, ForesightRef } from "./types.js"

/**
 * Ref directive that registers the element it is attached to:
 * `ref={foresight({ callback })}`. Pass an accessor (`foresight(() => options)`)
 * to update reactive options in place.
 */
export const foresight = (options: ForesightOptionsInput): ForesightRef =>
  createRegistration(options).ref()
