"use client"

import { useCallback, useEffect, useInsertionEffect, useRef, useState } from "react"
import { ForesightManager, type ForesightRegisterResult } from "js.foresight"
import type { ForesightOptions } from "../types"
import { useDeepStable } from "./useDeepStable"

// Registers and patches without subscribing to per-element state, for consumers that never read the state
export const useForesightRegistration = <T extends HTMLElement = HTMLElement>(
  options: ForesightOptions
): {
  element: T | null
  elementRef: (node: T | null) => void
  registerResults: ForesightRegisterResult | null
} => {
  const optionsRef = useRef(options)

  useInsertionEffect(() => {
    optionsRef.current = options
  })

  const [element, setElement] = useState<T | null>(null)
  const [registerResults, setRegisterResults] = useState<ForesightRegisterResult | null>(null)

  const elementRef = useCallback((node: T | null) => {
    setElement(node)
  }, [])

  // Register/unregister when the DOM node attaches or swaps.
  useEffect(() => {
    if (!element) {
      return
    }

    const result = ForesightManager.instance.register({
      ...optionsRef.current,
      element,
      callback: (...args) => optionsRef.current.callback(...args),
    })
    setRegisterResults(result)

    return () => {
      result.unregister()
      setRegisterResults(null)
    }
  }, [element])

  // Patch options on the existing registration without tearing it down.
  // meta and hitSlop are compared by content, not identity - an inline
  // `meta={{...}}` object would otherwise re-fire this effect every render and
  // loop with the useSyncExternalStore re-render it triggers.
  const meta = useDeepStable(options.meta)
  const hitSlop = useDeepStable(options.hitSlop)
  useEffect(() => {
    if (
      !registerResults ||
      !element ||
      !ForesightManager.instance.registeredElements.has(element)
    ) {
      return
    }

    ForesightManager.instance.replaceElementOptions(element, {
      ...optionsRef.current,
      meta,
      hitSlop,
      callback: (...args) => optionsRef.current.callback(...args),
    })
  }, [
    options.reactivateAfter,
    options.name,
    meta,
    options.enabled,
    hitSlop,
    element,
    registerResults,
  ])

  return { element, elementRef, registerResults }
}
