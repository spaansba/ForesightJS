import { Injectable, NgZone, PLATFORM_ID, VERSION, inject, signal } from "@angular/core"
import { isPlatformBrowser } from "@angular/common"
import {
  ForesightManager,
  UNREGISTERED_SNAPSHOT,
  createForesightRegistration,
  type ForesightElementState,
  type ForesightEvent,
  type ForesightEventMap,
} from "js.foresight"
import type { ForesightOptions, ForesightResult } from "../types"

const needsZoneForSignals = (): boolean => {
  const major = Number(VERSION.major)

  return major > 0 && major < 18
}

@Injectable({ providedIn: "root" })
export class ForesightService {
  private readonly zone = inject(NgZone)
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID))

  register(element: Element, options: ForesightOptions): ForesightResult {
    if (!this.isBrowser) {
      return {
        state: signal(UNREGISTERED_SNAPSHOT).asReadonly(),
        setOptions: () => {},
        reactivate: () => {},
        unregister: () => {},
      }
    }

    // Run ForesightManager calls outside Angular's zone so its global
    // pointermove listener, rAF loop, MutationObserver, and reactivation
    // timers do not trigger 60 Hz change detection or keep NgZone.isStable
    // false in Zone.js apps. Re-enter via zone.run for user callbacks and
    // event listeners. On Angular 18+, signal writes made outside the zone
    // notify the hybrid change-detection scheduler directly without a full
    // zone.run() tick; only Angular 17 still needs zone.run() for signal
    // writes. Both methods are passthroughs in zoneless apps.
    const withZonedCallback = (opts: ForesightOptions): ForesightOptions => ({
      ...opts,
      callback: (...args) => this.zone.run(() => opts.callback(...args)),
    })

    const handle = createForesightRegistration(withZonedCallback(options))
    const state = signal<Readonly<ForesightElementState>>(handle.getSnapshot())

    const syncState = needsZoneForSignals()
      ? () => this.zone.run(() => state.set(handle.getSnapshot()))
      : () => state.set(handle.getSnapshot())

    const unsubscribe = handle.subscribe(syncState)

    this.zone.runOutsideAngular(() => handle.register(element))

    return {
      state: state.asReadonly(),

      setOptions: nextOptions => {
        this.zone.runOutsideAngular(() => handle.setOptions(withZonedCallback(nextOptions)))
      },

      reactivate: () => {
        this.zone.runOutsideAngular(() => handle.reactivate())
      },

      unregister: () => {
        this.zone.runOutsideAngular(() => handle.unregister())
        unsubscribe()
      },
    }
  }

  listen<K extends ForesightEvent>(
    eventType: K,
    listener: (event: ForesightEventMap[K]) => void
  ): () => void {
    if (!this.isBrowser) {
      return () => {}
    }

    return this.zone.runOutsideAngular(() =>
      ForesightManager.instance.on(eventType, event => this.zone.run(() => listener(event)))
    )
  }
}
