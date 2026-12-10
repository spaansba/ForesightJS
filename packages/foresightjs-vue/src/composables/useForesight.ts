import {
  reactive,
  readonly,
  toRefs,
  toValue,
  onScopeDispose,
  watch,
  type MaybeRefOrGetter,
} from "vue"
import { createForesightRegistration } from "js.foresight"
import type { MaybeElement, ForesightOptions, ForesightResult } from "../types"
import { resolveElement } from "../utils/resolveElement"

/**
 * Registers a single element with ForesightManager.
 *
 * @param options - Registration options as a plain object, ref, or getter.
 *
 * Returns reactive refs for all element state (`status`, `hitCount`, etc.)
 * plus an `elementRef` function to bind the target element.
 *
 * @example
 * ```ts
 * const { status, elementRef } = useForesight({
 *   callback: () => prefetch('/about'),
 *   name: 'about-link',
 * })
 * ```
 * ```vue
 * <a :ref="elementRef" href="/about">About</a>
 * ```
 */
export const useForesight = (options: MaybeRefOrGetter<ForesightOptions>): ForesightResult => {
  const handle = createForesightRegistration(toValue(options))
  const state = reactive({ ...handle.getSnapshot() })

  const unsubscribe = handle.subscribe(() => {
    Object.assign(state, handle.getSnapshot())
  })

  const elementRef = (el: MaybeElement) => {
    const resolved = resolveElement(el)

    if (resolved) {
      handle.setOptions(toValue(options))
    }

    handle.register(resolved)
  }

  // Patch options (incl. enabled) on change. Deep so in-place mutations of a
  // ref/reactive options object fire too.
  watch(
    () => toValue(options),
    newOptions => {
      handle.setOptions(newOptions)
    },
    { deep: true, flush: "post" }
  )

  onScopeDispose(() => {
    handle.unregister()
    unsubscribe()
  })

  return { ...toRefs(readonly(state)), elementRef, reactivate: handle.reactivate }
}
