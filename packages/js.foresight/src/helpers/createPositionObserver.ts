export type PositionEntry = {
  target: Element
  boundingClientRect: DOMRect
  isIntersecting: boolean
}

export type PositionObserver = {
  observe: (element: Element) => void
  unobserve: (element: Element) => void
  disconnect: () => void
}

// [clipEdgeBitmask (1=top, 2=left, 4=right, 8=bottom), intersectionRatio, thresholdDelta]
type Clip = readonly [number, number, number]

const VISIBILITY_THRESHOLDS = [0, 1]
const SCROLL_REARM_MS = 100

const sameRect = (a: DOMRectReadOnly, b: DOMRectReadOnly) =>
  a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height

const getViewport = () => ({
  width: window.visualViewport?.width ?? window.innerWidth,
  height: window.visualViewport?.height ?? window.innerHeight,
})

const isDocumentScroll = (target: EventTarget | null) =>
  target === document || target === document.documentElement || target === window

// Keep threshold delta above 32-bit float ULP (Blink stores thresholds as float).
const computeDelta = (visW: number, visH: number, area: number) =>
  area > 0 ? Math.max(1e-5, Math.min(0.001, (0.5 * Math.min(visW || 1, visH || 1)) / area)) : 0.001

const toClip = (rect: DOMRectReadOnly, ir: DOMRectReadOnly, ratio: number): Clip | null => {
  if (ratio >= 1) {
    return null
  }

  const mask =
    (ir.top - rect.top > 0.5 ? 1 : 0) |
    (ir.left - rect.left > 0.5 ? 2 : 0) |
    (rect.right - ir.right > 0.5 ? 4 : 0) |
    (rect.bottom - ir.bottom > 0.5 ? 8 : 0)

  return [mask, ratio, computeDelta(ir.width, ir.height, rect.width * rect.height)]
}

const projectClip = (
  next: DOMRectReadOnly,
  ir: DOMRectReadOnly,
  ratio: number,
  mask: number
): Clip | null => {
  if (ratio >= 1) {
    return null
  }

  const w = Math.max(0, (mask & 4 ? ir.right : next.right) - (mask & 2 ? ir.left : next.left))
  const h = Math.max(0, (mask & 8 ? ir.bottom : next.bottom) - (mask & 1 ? ir.top : next.top))
  const area = next.width * next.height
  const nextRatio = area > 0 ? Math.min(1, (w * h) / area) : 0
  if (nextRatio >= 1) {
    return null
  }

  return [mask, nextRatio, computeDelta(w, h, area)]
}

export const createPositionObserver = (
  callback: (entries: PositionEntry[]) => void
): PositionObserver => {
  const visibleElements = new Set<Element>()
  const positionObservers = new Map<Element, IntersectionObserver>()
  const clipStates = new WeakMap<Element, Clip | null>()
  const latestRects = new WeakMap<Element, DOMRect>()
  const lastEntries = new WeakMap<Element, PositionEntry>()
  const lastBorderSizes = new WeakMap<Element, readonly [number, number]>()
  const pending = new Map<Element, PositionEntry>()
  const abortController = new AbortController()
  const channel = new MessageChannel()

  let viewport = getViewport()
  let flushScheduled = false
  let disconnected = false
  // 0 = idle, 1 = probing a scrolled container, 2 = probing all visible elements
  let probeState = 0
  let scrollTimer: ReturnType<typeof setTimeout> | undefined

  const flush = () => {
    flushScheduled = false
    if (disconnected || pending.size === 0) {
      pending.clear()

      return
    }

    const changed: PositionEntry[] = []
    for (const entry of pending.values()) {
      const last = lastEntries.get(entry.target)
      if (
        last &&
        last.isIntersecting === entry.isIntersecting &&
        sameRect(last.boundingClientRect, entry.boundingClientRect)
      ) {
        continue
      }

      lastEntries.set(entry.target, entry)
      changed.push(entry)
    }
    pending.clear()

    if (changed.length > 0) {
      callback(changed)
    }
  }

  channel.port1.onmessage = flush

  const enqueue = (entry: PositionEntry) => {
    if (disconnected) {
      return
    }

    pending.set(entry.target, entry)
    if (flushScheduled) {
      return
    }

    flushScheduled = true
    channel.port2.postMessage(null)
  }

  const intersectsViewport = (rect: DOMRectReadOnly) =>
    rect.width > 0 &&
    rect.height > 0 &&
    rect.right > 0 &&
    rect.left < viewport.width &&
    rect.bottom > 0 &&
    rect.top < viewport.height

  const untrack = (element: Element) => {
    const observer = positionObservers.get(element)
    if (!observer) {
      return
    }

    observer.disconnect()
    positionObservers.delete(element)
  }

  const pauseHidden = (element: Element, rect: DOMRect) => {
    latestRects.set(element, rect)
    clipStates.delete(element)
    untrack(element)
    enqueue({ target: element, boundingClientRect: rect, isIntersecting: false })
  }

  const markHidden = (element: Element, rect: DOMRect) => {
    const wasVisible = visibleElements.delete(element)
    clipStates.delete(element)
    latestRects.delete(element)
    lastBorderSizes.delete(element)
    untrack(element)
    if (wasVisible) {
      resizeObserver.unobserve(element)
    }

    enqueue({ target: element, boundingClientRect: rect, isIntersecting: false })
  }

  const hasSameBorderSize = (target: Element, size: ResizeObserverSize | undefined) => {
    if (!size) {
      return false
    }

    const prev = lastBorderSizes.get(target)
    lastBorderSizes.set(target, [size.inlineSize, size.blockSize])
    if (prev) {
      return prev[0] === size.inlineSize && prev[1] === size.blockSize
    }

    const last = latestRects.get(target) ?? lastEntries.get(target)?.boundingClientRect

    return (
      !!last &&
      Math.round(last.width) === Math.round(size.inlineSize) &&
      Math.round(last.height) === Math.round(size.blockSize)
    )
  }

  const track = (
    element: Element,
    rect: DOMRect,
    clip: Clip | null = clipStates.get(element) ?? null,
    allowRecalibrate = true
  ) => {
    if (disconnected || !visibleElements.has(element)) {
      return
    }

    positionObservers.get(element)?.disconnect()

    // For unclipped elements, a 1px outset guarantees intersectionRatio === 1.0
    // across subpixel/fractional-DPR layouts while crossing threshold: 1 on any
    // >= 2px move. For clipped elements, leave clipped edges unconstrained (0px)
    // so the clipping ancestor/viewport stays visible in entry.intersectionRect.
    const mask = clip ? clip[0] : 0
    const top = mask & 1 ? 0 : Math.round(rect.top) - 1
    const left = mask & 2 ? 0 : Math.round(rect.left) - 1
    const right = mask & 4 ? 0 : Math.round(viewport.width - rect.right) - 1
    const bottom = mask & 8 ? 0 : Math.round(viewport.height - rect.bottom) - 1
    const expectedRatio = clip ? clip[1] : 1
    const delta = clip ? clip[2] : 0
    const threshold = clip
      ? [0, Math.max(0, expectedRatio - delta), expectedRatio, Math.min(1, expectedRatio + delta)]
      : 1

    let current = rect
    let ratio: number | undefined

    const observer = new IntersectionObserver(
      entries => {
        if (disconnected || positionObservers.get(element) !== observer) {
          return
        }

        const entry = entries[entries.length - 1]
        if (!entry) {
          return
        }

        const next = entry.boundingClientRect
        const moved = !sameRect(next, current)
        if (!moved && entry.intersectionRatio === ratio) {
          return
        }

        const isFirst = ratio === undefined
        current = next
        if (!intersectsViewport(next)) {
          return
        }

        ratio = entry.intersectionRatio
        if (isFirst && !moved) {
          // Recalibrate once if expected clip/ratio disagreed with actual geometry
          // (e.g. a newly clipped edge after a resize or container change).
          const mismatch = clip ? Math.abs(ratio - expectedRatio) >= delta : ratio < 1
          if (!allowRecalibrate || !mismatch) {
            return
          }

          const actualClip = toClip(next, entry.intersectionRect, ratio)
          clipStates.set(element, actualClip)
          track(element, next, actualClip, false)

          return
        }

        latestRects.set(element, next)
        enqueue({ target: element, boundingClientRect: next, isIntersecting: true })

        const nextClip = projectClip(next, entry.intersectionRect, ratio, mask)
        clipStates.set(element, nextClip)
        track(element, next, nextClip)
      },
      { rootMargin: `${-top}px ${-right}px ${-bottom}px ${-left}px`, threshold }
    )

    observer.observe(element)
    positionObservers.set(element, observer)
  }

  const rearm = () => {
    clearTimeout(scrollTimer)
    scrollTimer = undefined
    if (disconnected) {
      return
    }

    for (const element of visibleElements) {
      if (positionObservers.has(element)) {
        continue
      }

      const rect = latestRects.get(element)
      if (!rect || !intersectsViewport(rect)) {
        continue
      }

      track(element, rect, clipStates.get(element) ?? null)
    }
  }

  // Single shared zero-reflow observer used during active scrolling so we do
  // not allocate per-element observers on every scroll frame.
  const probeObserver = new IntersectionObserver(entries => {
    probeState = 0
    probeObserver.disconnect()
    if (disconnected) {
      return
    }

    for (const entry of entries) {
      const { target, isIntersecting, boundingClientRect, intersectionRect, intersectionRatio } =
        entry
      if (!visibleElements.has(target)) {
        continue
      }

      if (!isIntersecting) {
        markHidden(target, boundingClientRect)
        continue
      }

      if (!intersectsViewport(boundingClientRect)) {
        pauseHidden(target, boundingClientRect)
        continue
      }

      clipStates.set(target, toClip(boundingClientRect, intersectionRect, intersectionRatio))
      latestRects.set(target, boundingClientRect)
      enqueue({ target, boundingClientRect, isIntersecting: true })
    }
  })

  const handleScroll = (event: Event) => {
    if (disconnected || visibleElements.size === 0) {
      return
    }

    const scrollTarget = event.target
    if (isDocumentScroll(scrollTarget)) {
      if (positionObservers.size > 0) {
        positionObservers.forEach(observer => observer.disconnect())
        positionObservers.clear()
      }

      if (probeState < 2) {
        probeState = 2
        for (const element of visibleElements) {
          probeObserver.observe(element)
        }
      }
    } else {
      if (!(scrollTarget instanceof Node)) {
        return
      }

      let affected = false
      for (const element of visibleElements) {
        if (!scrollTarget.contains(element)) {
          continue
        }

        affected = true
        untrack(element)
        if (probeState < 2) {
          probeState = 1
          probeObserver.observe(element)
        }
      }

      if (!affected) {
        return
      }
    }

    clearTimeout(scrollTimer)
    scrollTimer = setTimeout(rearm, SCROLL_REARM_MS)
  }

  const resizeObserver = new ResizeObserver(entries => {
    if (disconnected) {
      return
    }

    for (const { target, borderBoxSize } of entries) {
      if (!visibleElements.has(target) || hasSameBorderSize(target, borderBoxSize[0])) {
        continue
      }

      const rect = target.getBoundingClientRect()
      if (!intersectsViewport(rect)) {
        pauseHidden(target, rect)
        continue
      }

      latestRects.set(target, rect)
      if (positionObservers.has(target) || scrollTimer === undefined) {
        track(target, rect, clipStates.get(target) ?? null)
      }

      enqueue({ target, boundingClientRect: rect, isIntersecting: true })
    }
  })

  const visibilityObserver = new IntersectionObserver(
    entries => {
      if (disconnected) {
        return
      }

      for (const entry of entries) {
        const { target, isIntersecting, boundingClientRect, intersectionRect, intersectionRatio } =
          entry

        if (!isIntersecting) {
          markHidden(target, boundingClientRect)
          continue
        }

        const wasVisible = visibleElements.has(target)
        visibleElements.add(target)
        if (!wasVisible) {
          resizeObserver.observe(target)
        }

        if (!intersectsViewport(boundingClientRect)) {
          pauseHidden(target, boundingClientRect)
          continue
        }

        const clip = toClip(boundingClientRect, intersectionRect, intersectionRatio)
        clipStates.set(target, clip)
        latestRects.set(target, boundingClientRect)

        if (scrollTimer === undefined) {
          track(target, boundingClientRect, clip)
        }

        enqueue({ target, boundingClientRect, isIntersecting: true })
      }
    },
    { threshold: VISIBILITY_THRESHOLDS }
  )

  const handleViewportResize = () => {
    if (disconnected) {
      return
    }

    const next = getViewport()
    if (next.width === viewport.width && next.height === viewport.height) {
      return
    }

    viewport = next
    for (const element of visibleElements) {
      const rect = element.getBoundingClientRect()
      if (!intersectsViewport(rect)) {
        pauseHidden(element, rect)
        continue
      }

      latestRects.set(element, rect)
      if (scrollTimer === undefined) {
        track(element, rect)
      }

      enqueue({ target: element, boundingClientRect: rect, isIntersecting: true })
    }
  }

  document.addEventListener("scroll", handleScroll, {
    capture: true,
    passive: true,
    signal: abortController.signal,
  })

  const resizeTarget = window.visualViewport ?? window

  resizeTarget.addEventListener("resize", handleViewportResize, {
    signal: abortController.signal,
  })

  return {
    observe: element => {
      if (disconnected) {
        return
      }

      visibilityObserver.observe(element)
    },
    unobserve: element => {
      visibleElements.delete(element)
      untrack(element)
      probeObserver.unobserve(element)
      visibilityObserver.unobserve(element)
      resizeObserver.unobserve(element)
      clipStates.delete(element)
      latestRects.delete(element)
      lastEntries.delete(element)
      lastBorderSizes.delete(element)
      pending.delete(element)
    },
    disconnect: () => {
      disconnected = true
      clearTimeout(scrollTimer)
      scrollTimer = undefined
      positionObservers.forEach(observer => observer.disconnect())
      positionObservers.clear()
      visibleElements.clear()
      probeObserver.disconnect()
      visibilityObserver.disconnect()
      resizeObserver.disconnect()
      pending.clear()
      abortController.abort()
      channel.port1.onmessage = null
      channel.port1.close()
      channel.port2.close()
    },
  }
}
