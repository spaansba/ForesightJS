import type { ForesightOptions, ForesightResult } from "../types"
import { useForesightRegistration } from "./useForesightRegistration"
import { useForesightState } from "./useForesightState"

export const useForesight = <T extends HTMLElement = HTMLElement>(
  options: ForesightOptions
): ForesightResult<T> => {
  const { elementRef, handle } = useForesightRegistration<T>(options)

  return useForesightState(handle, { elementRef, reactivate: handle.reactivate })
}
