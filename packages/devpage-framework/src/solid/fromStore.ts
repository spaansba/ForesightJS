import { createMemo, createSignal, onCleanup, type Accessor } from "solid-js"
import type { Store } from "../shared/store"

export const fromStore = <T>(store: Store<T>): Accessor<T> => {
  const [version, setVersion] = createSignal(0)

  onCleanup(store.subscribe(() => setVersion(v => v + 1)))

  return createMemo(() => {
    version()

    return store.get()
  })
}
