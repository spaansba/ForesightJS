import {
  reactive,
  readonly,
  toRefs,
  toValue,
  onScopeDispose,
  warn,
  watch,
  type ComponentPublicInstance,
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

  let currentElement: Element | null = null
  let rootObserver: MutationObserver | null = null
  let observedParent: Node | null = null
  let observedInstance: ComponentPublicInstance | null = null
  let warnedInstance: ComponentPublicInstance | null = null

  const stopObservingRoot = () => {
    rootObserver?.disconnect()
    rootObserver = null
    observedParent = null
    observedInstance = null
  }

  const syncElement = (resolved: Element | null) => {
    if (resolved === currentElement) {
      return
    }

    currentElement = resolved

    if (resolved) {
      handle.setOptions(toValue(options))
    }

    handle.register(resolved)
  }

  const warnIfMultiRoot = (instance: ComponentPublicInstance, resolved: Element | null) => {
    if (resolved || warnedInstance === instance) {
      return
    }

    const rawEl = instance.$el as Node | null | undefined

    if (rawEl instanceof Text) {
      warnedInstance = instance
      warn(
        "[@foresightjs/vue] Target component renders multiple root nodes (or a text node) and cannot be registered. Wrap it in a single root element or bind elementRef to the target element directly."
      )
    }
  }

  // Vue does not re-invoke a parent's function ref when a child component
  // swaps its own root element on an internal re-render. Watch the child's
  // parentNode for childList mutations so we re-resolve instance.$el.
  const observeComponentRoot = (instance: ComponentPublicInstance) => {
    const parent = (instance.$el as Node | null | undefined)?.parentNode ?? null

    if (parent === observedParent && instance === observedInstance) {
      return
    }

    stopObservingRoot()

    if (!parent || typeof MutationObserver === "undefined") {
      return
    }

    observedParent = parent
    observedInstance = instance
    rootObserver = new MutationObserver(() => {
      const next = resolveElement(instance)
      syncElement(next)
      warnIfMultiRoot(instance, next)
      observeComponentRoot(instance)
    })
    rootObserver.observe(parent, { childList: true })
  }

  const elementRef = (el: MaybeElement) => {
    const resolved = resolveElement(el)
    syncElement(resolved)

    if (el && !(el instanceof Element)) {
      warnIfMultiRoot(el, resolved)
      observeComponentRoot(el)
    } else {
      stopObservingRoot()
    }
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
    stopObservingRoot()
    currentElement = null
    handle.unregister()
    unsubscribe()
  })

  return { ...toRefs(readonly(state)), elementRef }
}
