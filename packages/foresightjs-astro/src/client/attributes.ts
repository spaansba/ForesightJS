import {
  FORESIGHT_STRATEGY,
  type ForesightClientOptions,
  type ForesightLinkOptions,
} from "../types"
import { parseHitSlop } from "../hitSlop"

export const shouldRegister = (
  anchor: HTMLAnchorElement,
  options: ForesightClientOptions
): boolean => {
  const attrValue = anchor.dataset.astroPrefetch

  if (attrValue === undefined) {
    return Boolean(options.prefetchAll) && options.defaultStrategy === FORESIGHT_STRATEGY
  }

  return attrValue === FORESIGHT_STRATEGY
}

const optionsFromDataset = ({ dataset }: HTMLAnchorElement): ForesightLinkOptions => {
  const reactivateAfter = dataset.foresightReactivateAfter?.trim()
    ? Number(dataset.foresightReactivateAfter)
    : Number.NaN

  const parsed = {
    hitSlop: parseHitSlop(dataset.foresightHitSlop),
    name: dataset.foresightName || undefined,
    reactivateAfter: Number.isNaN(reactivateAfter) ? undefined : reactivateAfter,
    enabled:
      dataset.foresightEnabled === undefined ? undefined : dataset.foresightEnabled !== "false",
  } satisfies Record<keyof ForesightLinkOptions, unknown>

  return Object.fromEntries(Object.entries(parsed).filter(([, v]) => v !== undefined))
}

/**
 * Merge order (weakest to strongest): `linkDefaults`, matching `rules` in
 * declaration order, `data-foresight-*` attributes.
 */
export const optionsForAnchor = (
  anchor: HTMLAnchorElement,
  options: ForesightClientOptions
): ForesightLinkOptions => {
  const merged: ForesightLinkOptions = { ...options.linkDefaults }

  for (const { selector, ...ruleOptions } of options.rules ?? []) {
    if (anchor.matches(selector)) {
      Object.assign(merged, ruleOptions)
    }
  }

  return Object.assign(merged, optionsFromDataset(anchor))
}
