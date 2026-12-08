import { createSubscriber } from "svelte/reactivity"
import type { Store } from "../shared/store"

export const fromStore = <T>(store: Store<T>) => {
  const subscribe = createSubscriber(update => store.subscribe(update))

  return {
    get current() {
      subscribe()

      return store.get()
    },
  }
}
