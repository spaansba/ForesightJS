"use client"

import { useEffect, useState } from "react"
import { createForesight, type ForesightHandle } from "js.foresight"
import type { ForesightOptions } from "../types"

// Registers and patches without subscribing to per-element state, for consumers that never read the state
export const useForesightRegistration = <T extends HTMLElement = HTMLElement>(
  options: ForesightOptions
): {
  elementRef: (node: T | null) => void
  handle: ForesightHandle
} => {
  const [handle] = useState(() => createForesight(options))

  useEffect(() => {
    handle.setOptions(options)
  })

  useEffect(() => () => handle.detach(), [handle])

  return { elementRef: handle.attach, handle }
}
