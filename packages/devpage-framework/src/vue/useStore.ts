import { onScopeDispose, shallowRef } from "vue"
import type { Store } from "../shared/store"

export const useStore = <T>(store: Store<T>) => {
  const state = shallowRef(store.get())
  onScopeDispose(
    store.subscribe(() => {
      state.value = store.get()
    })
  )

  return state
}
