---
sidebar_position: 2
keywords:
  - ForesightJS
  - element configuration
  - registration options
  - registration options
  - hitSlop
  - element metadata
description: The options you pass when registering an element with ForesightManager
last_updated:
  date: 2026-06-10
  author: Bart Spaans
---

import ElementSettings from "../\_partials/\_registration-options.mdx"

# Registration Options

When registering elements with the `ForesightManager`, you can provide configuration specific to each element. This allows you to fine-tune prediction behavior on a per-element basis.

## Basic Element Registration

```javascript
const myElement = document.getElementById("my-element")

const { unregister, setOptions, getSnapshot } = ForesightManager.instance.register({
  element: myElement, // Required: The element to monitor
  callback: () => {
    // Required: Function that executes when interaction is predicted
    console.log("prefetching")
  },
  hitSlop: 50, // slop around the element, making its hitbox bigger
  name: "My Foresight button!", // name visible in the debug tools
  meta: {
    route: "/about",
  }, // your custom meta data for analytics
  reactivateAfter: 5 * 60 * 1000, // time for the element to reactivate after the callback has been hit
  enabled: true, // when false the element stays registered but inactive
})
```

## Updating Options After Registration

Call `setOptions` on the returned handle to update options without unregistering the element. Pass a functional updater to patch specific fields while keeping the rest, or pass a plain options object to replace all options (resetting omitted fields to their defaults). Calling `register` again for the same element also replaces options and returns the same handle.

```javascript
const handle = ForesightManager.instance.register({ element: myElement, callback })

// Patch specific fields
handle.setOptions(prev => ({
  ...prev,
  hitSlop: 100,
  enabled: false,
}))

// Replace all options (omitted fields reset to defaults)
handle.setOptions({
  callback: () => console.log("new callback"),
})
```

To toggle `enabled` from outside the handle owner (for example, in DevTools), use `ForesightManager.instance.setElementEnabled(myElement, false)`.

The framework integrations use `setOptions` under the hood: the React hooks, Vue composables/directive, Svelte attachments and Angular directive/service/component update the registration in place whenever your options change, and removing an option resets it to its default.

<ElementSettings />
