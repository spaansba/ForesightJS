---
"@foresightjs/vue": patch
---

- Track root element swaps on component refs (including `<Foresight :as="ChildComponent">`) so the old root element is unregistered and the new root element is registered when a child component re-renders with a different root.
- Emit a dev-mode warning via Vue's `warn()` when a target component renders multiple root nodes (or a text node) and cannot be registered.
