---
sidebar_position: 3
keywords:
  - ForesightJS
  - JS.Foresight
  - Prefetching
  - Solid
  - SolidJS
  - Signals
  - useForesight
  - "@foresightjs/solid"
description: The useForesight primitive from @foresightjs/solid
last_updated:
  date: 2026-12-10
  author: Bart Spaans
---

# useForesight

`useForesight` registers a single element and gives you back its prediction `state` as an accessor, a `ref` directive factory to put on the element, and `reactivate` to re-arm it. Use it over the [`foresight`](./foresight.md) ref directive when you want to read state like `status` in your JSX.

```tsx
import { useForesight } from "@foresightjs/solid"

export const AboutLink = () => {
  const about = useForesight({
    callback: () => console.log("user is likely to click this"),
    name: "about-link",
    hitSlop: 10,
  })

  return (
    <a href="/about" ref={about.ref()} class={{ predicted: about.state().status !== "idle" }}>
      About
    </a>
  )
}
```

Call `useForesight` in your component body and put `ref={result.ref()}` on the element. Note the call: `ref()` creates the directive inside the element's owner, so the element registers once it is attached and unregisters when its branch (a `<Show>`, `<For>` or the component itself) is disposed. The same result can be attached to a new element over time. The latest element wins and the state follows it. Like [`foresight`](./foresight.md#on-components), `ref()` also works on components that forward `ref`.

## Options

The options are the [registration options](./configuration/registration-options.md), minus the `element` (`ref` provides that). `callback` is the only required field.

A plain options object is read once. To make options reactive, pass an accessor. The registration is updated in place when options change. Each options object describes the full configuration, so omitted fields reset to their defaults:

```tsx
import { createSignal } from "solid-js"
import { useForesight } from "@foresightjs/solid"

export const AboutLink = () => {
  const [enabled, setEnabled] = createSignal(true)

  const about = useForesight(() => ({
    callback: () => prefetch("/about"),
    name: "about-link",
    enabled: enabled(),
  }))

  return (
    <a href="/about" ref={about.ref()}>
      About
    </a>
  )
}
```

## Reactive state

`state()` returns every [state](./configuration/registration-options.md#state-fields) field. It is an immutable snapshot that is replaced on every logical change, so reading it in your JSX updates when it changes. The ones you'll reach for most:

- `status` → `"idle"` waiting for a hit, `"running"` while your (awaited) callback is mid-flight, `"succeeded"` or `"failed"` once it completed
- `isActive` → eligible to fire (not disabled, not on a limited connection, not parked)
- `lifecycle` → `"attached"`, `"parked"` (detached from the DOM, resumes when it reconnects) or `"unregistered"`
- `hitCount`, `status`, `error` → how the last run went

```tsx
import { Show } from "solid-js"
import { useForesight } from "@foresightjs/solid"

export const AboutLink = () => {
  const about = useForesight({
    callback: async () => {
      await fetch("/api/about")
    },
    name: "about",
  })

  return (
    <a href="/about" ref={about.ref()} class={{ predicted: about.state().status !== "idle" }}>
      About
      <Show when={about.state().status === "running"}>…</Show>
    </a>
  )
}
```

Always read through the accessor (`about.state().status`). Storing `about.state()` in a variable captures a single snapshot and loses reactivity. When the element is removed, `state()` resets to the unregistered snapshot.

## Reactivate

`reactivate()` re-arms a settled (`succeeded` or `failed`) element so prediction can fire again without waiting for `reactivateAfter`. It does nothing while no element is registered.

```tsx
const about = useForesight({ callback: () => prefetch("/about") })

<button onClick={() => about.reactivate()}>Prefetch again</button>
```
