---
sidebar_position: 6
keywords:
  - ForesightJS
  - JS.Foresight
  - Prefetching
  - Solid
  - SolidJS
  - Solid Router
  - usePreloadRoute
  - Routing
description: Preload Solid Router routes with ForesightJS
last_updated:
  date: 2026-12-10
  author: Bart Spaans
---

# Solid Router

## Solid Router's Preloading

[Solid Router](https://github.com/solidjs/solid-router) 2.0 preloads nothing by default. You opt in with link preload strategies such as `intentPreload()`, which preloads a link when it is hovered, focused or touched. ForesightJS starts earlier by predicting the target from mouse trajectory, Tab navigation, and scrolling, and only preloads links the user is likely to click.

## ForesightLink

Call the function returned by `usePreloadRoute` in the callback. With `preloadData: true` it loads the matched routes' lazy components and runs their `preload` functions without navigating. This component is meant for internal, client-routed links and must render inside your router:

```tsx title="src/components/ForesightLink.tsx"
import { Show } from "solid-js"
import type { JSX } from "@solidjs/web"
import { usePreloadRoute } from "@solidjs/router"
import { foresight } from "@foresightjs/solid"

type ForesightLinkProps = JSX.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }

export const ForesightLink = (props: ForesightLinkProps) => {
  const preload = usePreloadRoute()

  return (
    <Show when={props.href} keyed>
      {href => (
        <a
          {...props}
          preload="false"
          ref={[
            props.ref,
            foresight({
              name: href,
              callback: () => preload(href, { preloadData: true }),
            }),
          ]}
        />
      )}
    </Show>
  )
}
```

Use it like a normal internal link:

```tsx title="src/pages/Home.tsx"
import { ForesightLink } from "../components/ForesightLink"

export default function Home() {
  return <ForesightLink href="/about">About</ForesightLink>
}
```

Pass the same URL you would use in a normal `href`, including your router's `base` when applicable. Keep external URLs, downloads, and links that require a full page reload as normal anchors without ForesightJS.

## Fresh state per destination

The keyed `<Show>` re-creates the anchor when `href` changes. The old registration is unregistered and the new destination gets a fresh prediction state. By default a registration fires only once (`reactivateAfter: Infinity`), which matters for reused links in lists or persistent layouts. Passing options as an accessor instead would keep the old registration and its state, so a link that already fired would not preload its new destination.

## Automatic preload settings

`preload="false"` opts this link out of any link preload strategies you configured on the router, leaving ForesightJS in control of when to preload. Omit it to keep the router's automatic triggers as well. It does not disable calls to `usePreloadRoute`, and the anchor still uses the router's normal click navigation.

## Code-only preloading

If you only want to load route code without running `preload` functions, drop the option: `preload(href)`. Preloading data can run server requests before a click, so choose code-only preloading when speculative data loading is unsuitable.
