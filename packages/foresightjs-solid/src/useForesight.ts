import { createSignal, onCleanup } from "solid-js"
import { createRegistration } from "./registration.js"
import type { ForesightOptionsInput, ForesightResult } from "./types.js"

/**
 * Registers one element and exposes its reactive state. Attach with
 * `ref={result.ref()}` and read `result.state()`.
 */
export const useForesight = (options: ForesightOptionsInput): ForesightResult => {
  const { handle, ref } = createRegistration(options)
  const [state, setState] = createSignal(handle.getSnapshot())

  onCleanup(handle.subscribe(() => setState(handle.getSnapshot())))

  return { state, ref, reactivate: handle.reactivate }
}
