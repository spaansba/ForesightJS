import { createSubscriber } from "svelte/reactivity"
import { getReactivateAfter, onReset, subscribeReactivateAfter } from "../shared/controls"

const subscribeReactivate = createSubscriber(subscribeReactivateAfter)

export const reactivateAfter = {
  get current() {
    subscribeReactivate()

    return getReactivateAfter()
  },
}

let resets = 0
const subscribeReset = createSubscriber(update =>
  onReset(() => {
    resets += 1
    update()
  })
)

export const resetKey = {
  get current() {
    subscribeReset()

    return resets
  },
}

export const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))
