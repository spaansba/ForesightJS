import { Injectable, NgZone, PLATFORM_ID, inject, signal } from "@angular/core"
import { isPlatformBrowser } from "@angular/common"
import {
  ForesightManager,
  createForesightHandle,
  createUnregisteredSnapshot,
  type ForesightElementState,
  type ForesightEvent,
  type ForesightEventMap,
} from "js.foresight"
import type { ForesightOptions, ForesightRegistration } from "../types"

export const UNREGISTERED_STATE: Readonly<ForesightElementState> = createUnregisteredSnapshot()

@Injectable({ providedIn: "root" })
export class ForesightService {
  private readonly zone = inject(NgZone)
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID))

  register(element: Element, options: ForesightOptions): ForesightRegistration {
    if (!this.isBrowser) {
      return {
        state: signal(UNREGISTERED_STATE).asReadonly(),
        update: () => {},
        unregister: () => {},
        getSnapshot: () => UNREGISTERED_STATE,
      }
    }

    // Run ForesightManager calls outside Angular's zone so its global
    // pointermove listener, rAF loop, MutationObserver, and reactivation
    // timers do not trigger 60 Hz change detection or keep NgZone.isStable
    // false in Zone.js apps. Re-enter via zone.run at every boundary where
    // the manager calls back into Angular (user callback, state writes,
    // event listeners); Angular 17 does not schedule change detection for
    // signal writes made outside the zone (18+ does via the hybrid
    // scheduler). Both methods are passthroughs in zoneless apps.
    const withZonedCallback = (opts: ForesightOptions): ForesightOptions => ({
      ...opts,
      callback: (...args) => this.zone.run(() => opts.callback(...args)),
    })

    const handle = createForesightHandle(withZonedCallback(options))
    const state = signal<Readonly<ForesightElementState>>(handle.getSnapshot())
    const unsubscribe = handle.subscribe(() => {
      this.zone.run(() => state.set(handle.getSnapshot()))
    })

    this.zone.runOutsideAngular(() => handle.attach(element))

    return {
      state: state.asReadonly(),
      update: nextOptions => {
        this.zone.runOutsideAngular(() => handle.setOptions(withZonedCallback(nextOptions)))
      },
      unregister: () => {
        this.zone.runOutsideAngular(() => handle.detach())
        unsubscribe()
      },
      getSnapshot: handle.getSnapshot,
    }
  }

  listen<K extends ForesightEvent>(
    eventType: K,
    listener: (event: ForesightEventMap[K]) => void
  ): () => void {
    if (!this.isBrowser) {
      return () => {}
    }

    const controller = new AbortController()
    const stableListener = (event: ForesightEventMap[K]) => this.zone.run(() => listener(event))

    this.zone.runOutsideAngular(() => {
      ForesightManager.instance.addEventListener(eventType, stableListener, {
        signal: controller.signal,
      })
    })

    return () => controller.abort()
  }
}
