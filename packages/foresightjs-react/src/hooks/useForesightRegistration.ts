"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { createForesightRegistration, type ForesightRegistration } from "js.foresight"
import type { ForesightOptions } from "../types"

// Registers and patches without subscribing to per-element state, for consumers that never read the state
export const useForesightRegistration = <T extends HTMLElement = HTMLElement>(
  options: ForesightOptions
): {
  elementRef: (node: T | null) => void
  handle: ForesightRegistration
} => {
  const [handle] = useState(() => createForesightRegistration(options))
  const latestOptionsRef = useRef(options)
  // oxlint-disable-next-line react/refs
  latestOptionsRef.current = options

  useEffect(() => {
    handle.setOptions(options)
  })

  const nodeRef = useRef<T | null>(null)

  useEffect(() => {
    handle.register(nodeRef.current)

    return () => handle.unregister()
  }, [handle])

  // Sync latest options right before registering so a conditionally-mounted
  // element never registers with stale options from an earlier render.
  const elementRef = useCallback(
    (node: T | null) => {
      nodeRef.current = node

      if (!node) {
        queueMicrotask(() => {
          if (!nodeRef.current) {
            handle.register(null)
          }
        })

        return
      }

      handle.setOptions(latestOptionsRef.current)
      handle.register(node)
    },
    [handle]
  )

  return { elementRef, handle }
}
