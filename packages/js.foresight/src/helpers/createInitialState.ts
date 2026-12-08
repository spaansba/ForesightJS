import { DEFAULT_REACTIVATE_AFTER } from "../constants"
import type {
  ForesightElementInternal,
  ForesightElementState,
  ForesightMeta,
  ForesightRegisterOptions,
  ForesightRegisterOptionsWithoutElement,
  HitSlop,
} from "../types/types"
import { normalizeHitSlop } from "./rectAndHitSlop"
import { deriveState, type ElementInputs } from "./elementState"

const EMPTY_META = Object.freeze({}) as ForesightMeta

const createBaseInputs = (isLimitedConnection: boolean): ElementInputs => {
  return {
    id: "",
    name: "",
    meta: EMPTY_META,
    // Fresh object per call - Vue wraps the snapshot reactively.
    hitSlop: { top: 0, left: 0, right: 0, bottom: 0 },
    isLimitedConnection,
    isIntersectingWithViewport: false,
    isRegistered: false,
    isParked: false,
    isEnabled: false,
    phase: "armed",
    hitCount: 0,
    durationMs: undefined,
    status: undefined,
    error: null,
    reactivateAfter: DEFAULT_REACTIVATE_AFTER,
  }
}

/**
 * Fills every omitted registration option with its default. Shared by
 * registration and {@link ForesightManager.replaceElementOptions} so both agree
 * on what an omitted option means.
 */
export const resolveElementOptions = (
  options: ForesightRegisterOptions,
  defaultHitSlop: Exclude<HitSlop, number>
) =>
  ({
    callback: options.callback,
    name: options.name || options.element.id || "unnamed",
    meta: options.meta ?? EMPTY_META,
    hitSlop: options.hitSlop !== undefined ? normalizeHitSlop(options.hitSlop) : defaultHitSlop,
    reactivateAfter: options.reactivateAfter ?? DEFAULT_REACTIVATE_AFTER,
    enabled: options.enabled !== false,
  }) satisfies Required<ForesightRegisterOptionsWithoutElement>

/**
 * Creates the internal record for a newly registered element, including the
 * initial immutable state snapshot.
 */
export const createElementInternal = (
  options: ForesightRegisterOptions,
  id: string,
  defaultHitSlop: Exclude<HitSlop, number>,
  isLimitedConnection: boolean
): ForesightElementInternal => {
  const { element } = options
  const {
    callback,
    name,
    meta,
    hitSlop,
    reactivateAfter,
    enabled: isEnabled,
  } = resolveElementOptions(options, defaultHitSlop)

  const state = deriveState({
    ...createBaseInputs(isLimitedConnection),
    id,
    name,
    meta,
    hitSlop,
    isRegistered: true,
    isEnabled,
    reactivateAfter,
  })

  return {
    state,
    // Empty until the manager measures it after the registering task, so a
    // batch of registrations costs one layout instead of one per element.
    bounds: {
      originalRect: new DOMRectReadOnly(),
      expandedRect: { top: 0, left: 0, right: 0, bottom: 0 },
    },
    element,
    callback,
    reactivateTimeoutId: undefined,
    subscribers: undefined,
    boundsSubscribers: undefined,
  }
}

/**
 * Snapshot of the flat state shape for an element that is not (yet) tracked by the
 * manager. Reuses the same fields as a registered element so consumers don't need
 * to special-case `null`.
 *
 * Used in two situations:
 * 1. The manager refuses to register the element (touch device, limited connection,
 *    etc.) - pass `isLimitedConnection` to reflect that.
 * 2. Framework wrappers (React, Vue, Angular) need an initial snapshot before `register()`
 *    has run. `register()` requires a real DOM element, which only exists after
 *    the consumer's first render commits, so the wrapper returns this snapshot
 *    during that brief window. Pass `isLimitedConnection: false` for this case.
 */
export const createUnregisteredSnapshot = (isLimitedConnection: boolean): ForesightElementState => {
  return deriveState(createBaseInputs(isLimitedConnection))
}
