import type { ForesightDirectiveInputs, ForesightOptions } from "../types"

export const resolveOptions = ({
  value,
  ...overrides
}: ForesightDirectiveInputs): ForesightOptions | null => {
  if (!value) {
    return null
  }

  const base = typeof value === "function" ? { callback: value } : value
  const defined = Object.entries(overrides).filter(([, v]) => v !== undefined)

  return { ...base, ...(Object.fromEntries(defined) as Partial<ForesightOptions>) }
}
