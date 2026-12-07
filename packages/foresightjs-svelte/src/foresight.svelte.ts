import type { Attachment } from "svelte/attachments"
import { attachForesight } from "./attachForesight.svelte.js"
import type { ForesightOptionsInput } from "./types.js"

/**
 * Registers the element it is attached to: `{@attach foresight({ callback })}`.
 * Pass a getter (`foresight(() => options)`) to update reactive options in place.
 */
export const foresight =
  (options: ForesightOptionsInput): Attachment =>
  element =>
    attachForesight(element, options).unregister
