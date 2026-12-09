import { DEFAULT_REACTIVATE_AFTER } from "../constants"
import type {
  ForesightElementInternal,
  ForesightElementState,
  ForesightMeta,
  ForesightRegisterOptions,
  ForesightOptions,
  HitSlop,
} from "../types/types"
import { normalizeHitSlop } from "./rectAndHitSlop"
import { deriveState, type ElementInputs } from "./elementState"
import { deriveElementName } from "./deriveElementName"

const EMPTY_META = Object.freeze({}) as ForesightMeta

const createBaseInputs = (): ElementInputs => {
  return {
    id: "",
    name: "",
    meta: EMPTY_META,
    // Fresh object per call - Vue wraps the snapshot reactively.
    hitSlop: { top: 0, left: 0, right: 0, bottom: 0 },
    isIntersectingWithViewport: false,
    isRegistered: false,
    isParked: false,
    isEnabled: false,
    status: "idle",
    hitCount: 0,
    durationMs: undefined,
    error: null,
    reactivateAfter: DEFAULT_REACTIVATE_AFTER,
  }
}

/**
 * Fills every omitted registration option with its default. Shared by
 * registration and `setOptions` so both agree
 * on what an omitted option means.
 */
export const resolveElementOptions = (
  options: ForesightRegisterOptions,
  defaultHitSlop: Exclude<HitSlop, number>,
  derivedName?: string
) =>
  ({
    callback: options.callback,
    name: options.name || derivedName || deriveElementName(options.element),
    meta: options.meta ?? EMPTY_META,
    hitSlop: options.hitSlop !== undefined ? normalizeHitSlop(options.hitSlop) : defaultHitSlop,
    reactivateAfter: options.reactivateAfter ?? DEFAULT_REACTIVATE_AFTER,
    enabled: options.enabled !== false,
  }) satisfies Required<ForesightOptions>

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

  const state = deriveState(
    {
      ...createBaseInputs(),
      id,
      name,
      meta,
      hitSlop,
      isRegistered: true,
      isParked: !element.isConnected,
      isEnabled,
      reactivateAfter,
    },
    isLimitedConnection
  )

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
    derivedName: options.name ? undefined : name,
    reactivateTimeoutId: undefined,
    subscribers: undefined,
    boundsSubscribers: undefined,
    owner: undefined,
    onDisplace: undefined,
  }
}

/**
 * State snapshot for an element that is not registered. Framework integrations
 * use it before `register()` has run and after the element is unregistered, so
 * consumers never have to special-case `null`.
 */
export const createUnregisteredSnapshot = (): ForesightElementState =>
  deriveState(createBaseInputs(), false)

/**
 * Shared, deeply-immutable snapshot for an unregistered element. Safe to share
 * across handles, SSR, and `useSyncExternalStore` without allocating per call.
 */
export const UNREGISTERED_SNAPSHOT: Readonly<ForesightElementState> = Object.freeze(
  deriveState(
    {
      ...createBaseInputs(),
      hitSlop: Object.freeze({ top: 0, left: 0, right: 0, bottom: 0 }),
    },
    false
  )
)
