---
sidebar_position: 7
keywords:
  - ForesightJS
  - JS.Foresight
  - Prefetching
  - TanStack Router
  - TanStack Start
  - Routing
  - React
  - createLink
  - preloadRoute
description: Integration details to add ForesightJS to your TanStack Router and TanStack Start projects
last_updated:
  date: 2026-12-10
  author: Bart Spaans
---

# TanStack Router

## TanStack Router's Preloading

TanStack Router's [`Link`](https://tanstack.com/router/latest/docs/framework/react/guide/preloading) supports `preload="intent"` (on hover/touchstart), `preload="viewport"` (when entering the viewport), and `preload="render"`.

ForesightJS starts earlier than `preload="intent"` by predicting the target from mouse trajectory, Tab navigation, and scrolling, while avoiding the wasted requests of `preload="viewport"`. It works the same way in both **TanStack Router** and **TanStack Start**.

## ForesightLink Component

Use TanStack Router's [`createLink`](https://tanstack.com/router/latest/docs/framework/react/guide/custom-link) utility together with [`useForesight`](./useForesight.md). This keeps full type-safety and autocomplete for `to`, `params`, `search`, and `hash` while letting ForesightJS call `router.preloadRoute()` before the cursor reaches the link.

We pass `preload={false}` so TanStack Router does not also trigger its own hover or viewport preloading. On mobile devices ForesightJS falls back to the configured [`touchDeviceStrategy`](../configuration/global-settings.md#touch-device-settings).

```tsx title="src/components/ForesightLink.tsx"
import { forwardRef, type AnchorHTMLAttributes } from "react"
import { createLink, useRouter, type LinkComponent } from "@tanstack/react-router"
import { useForesight, type ForesightOptions } from "@foresightjs/react"

interface ForesightAnchorProps
  extends AnchorHTMLAttributes<HTMLAnchorElement>, Omit<ForesightOptions, "callback"> {
  onForesightPredict?: () => void
}

const ForesightAnchor = forwardRef<HTMLAnchorElement, ForesightAnchorProps>(
  function ForesightAnchor(
    { onForesightPredict, hitSlop, name, meta, reactivateAfter, enabled, ...props },
    forwardedRef
  ) {
    const { elementRef } = useForesight<HTMLAnchorElement>({
      callback: () => onForesightPredict?.(),
      hitSlop,
      name,
      meta,
      reactivateAfter,
      enabled,
    })

    const setRef = (node: HTMLAnchorElement | null) => {
      elementRef(node)
      if (typeof forwardedRef === "function") {
        forwardedRef(node)
      } else if (forwardedRef) {
        forwardedRef.current = node
      }
    }

    return <a {...props} ref={setRef} />
  }
)

const CreatedForesightLink = createLink(ForesightAnchor)

export const ForesightLink: LinkComponent<typeof ForesightAnchor> = props => {
  const router = useRouter()

  return (
    <CreatedForesightLink
      preload={false}
      {...props}
      onForesightPredict={() => {
        void router.preloadRoute(props).catch(() => {})
      }}
    />
  )
}
```

## Usage

Use `ForesightLink` anywhere you would normally use TanStack Router's `Link`. All route props stay fully type-checked:

```tsx
import { ForesightLink } from "./components/ForesightLink"

export function Navigation() {
  return (
    <nav>
      <ForesightLink to="/posts/$postId" params={{ postId: "42" }} hitSlop={20}>
        Read post
      </ForesightLink>
      <ForesightLink to="/search" search={{ q: "foresight" }}>
        Search
      </ForesightLink>
    </nav>
  )
}
```

`router.preloadRoute()` loads both the route's lazy code chunk and its `loader` data (including any TanStack Query `ensureQueryData` calls inside the loader).

:::tip Aligning with `defaultPreloadStaleTime`
By default, ForesightJS fires a link's callback once (`reactivateAfter: Infinity`), while TanStack Router marks preloaded data stale after `30_000` ms (`defaultPreloadStaleTime`). If users stay on a page for a long time and you want links to re-preload after TanStack Router's stale window, set `reactivateAfter: 30_000` on `ForesightLink`.
:::
