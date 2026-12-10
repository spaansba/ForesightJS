---
sidebar_position: 6
keywords:
  - ForesightJS
  - JS.Foresight
  - Prefetching
  - React Router
  - Routing
  - React
  - PrefetchPageLinks
description: Integration details to add ForesightJS to your React Router projects
last_updated:
  date: 2026-11-14
  author: Bart Spaans
---

# React Router

## React Router's Prefetching

This example requires React Router v7 in [Framework Mode](https://reactrouter.com/7.18.4/start/modes#framework). Its `Link` supports `prefetch="intent"` and `prefetch="viewport"`, and `PrefetchPageLinks` can prefetch a route when ForesightJS predicts intent.

`prefetch="intent"` starts when the link is hovered or focused, and `prefetch="viewport"` prefetches every visible link. ForesightJS starts earlier than `intent` by predicting the target from mouse trajectory and Tab navigation, and only prefetches links the user is likely to click.

`PrefetchPageLinks` requires framework context and cannot be used under a plain `BrowserRouter` or standalone `RouterProvider`. In those apps, put your own data fetch or route-module import in the Foresight callback instead.

## ForesightLink Component

Below is a wrapper around the React Router `Link` using [`<Foresight as={Link}>`](./foresight-component.md). `<Foresight>` handles its own options (`hitSlop`, `foresightName`, `meta`, `reactivateAfter`, `enabled`) and forwards the rest straight to `Link`. The callback flips a flag that renders `PrefetchPageLinks` for the target route. On mobile devices ForesightJS falls back to the configured [`touchDeviceStrategy`](../configuration/global-settings.md#touch-device-settings).

```tsx
import { Foresight, type ForesightAsProps } from "@foresightjs/react"
import { useState } from "react"
import { createPath, Link, PrefetchPageLinks, useResolvedPath } from "react-router"

type ForesightLinkProps = Omit<ForesightAsProps<typeof Link>, "as" | "callback" | "prefetch">

export function ForesightLink(props: ForesightLinkProps) {
  const [shouldPrefetch, setShouldPrefetch] = useState(false)
  const page = createPath(useResolvedPath(props.to, { relative: props.relative }))

  return (
    <>
      {shouldPrefetch && <PrefetchPageLinks page={page} />}
      <Foresight
        as={Link}
        prefetch="none"
        callback={() => setShouldPrefetch(true)}
        {...props}
      />
    </>
  )
}
```

## Usage

```tsx
export function Navigation() {
  return (
    <>
      <ForesightLink to="/contact" hitSlop={20} foresightName="contact-link">
        contact
      </ForesightLink>
      <ForesightLink to="/about" foresightName="about-link">
        about
      </ForesightLink>
    </>
  )
}
```
