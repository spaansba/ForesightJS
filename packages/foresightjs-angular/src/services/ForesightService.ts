import { Injectable, NgZone, PLATFORM_ID, inject, signal } from "@angular/core"
import { isPlatformBrowser } from "@angular/common"
import {
  ForesightManager,
  createUnregisteredSnapshot,
  type ForesightCallback,
  type ForesightElementState,
  type ForesightEvent,
  type ForesightEventMap,
  type ForesightRegisterResult,
} from "js.foresight"
import type { ForesightOptions, ForesightRegistration } from "../types"

export const UNREGISTERED_STATE: Readonly<ForesightElementState> = createUnregisteredSnapshot(false)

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

    const state = signal<Readonly<ForesightElementState>>(UNREGISTERED_STATE)
    let optionsRef = options

    // Run ForesightManager calls outside Angular's zone so its global
    // pointermove listener, rAF loop, MutationObserver, and reactivation
    // timers do not trigger 60 Hz change detection or keep NgZone.isStable
    // false in Zone.js apps. Re-enter via zone.run at every boundary where
    // the manager calls back into Angular (user callback, state writes,
    // event listeners); Angular 17 does not schedule change detection for
    // signal writes made outside the zone (18+ does via the hybrid
    // scheduler). Both methods are passthroughs in zoneless apps.
    const callback: ForesightCallback = (...args) =>
      this.zone.run(() => optionsRef.callback(...args))
    const setState = (s: Readonly<ForesightElementState>) => this.zone.run(() => state.set(s))

    let result: ForesightRegisterResult | null = this.zone.runOutsideAngular(() =>
      ForesightManager.instance.register({
        ...optionsRef,
        element,
        callback,
      })
    )
    setState(result.getSnapshot())
    let unsubscribe: (() => void) | null = result.subscribe(() => {
      if (result) {
        setState(result.getSnapshot())
      }
    })

    return {
      state: state.asReadonly(),
      update: nextOptions => {
        optionsRef = nextOptions

        this.zone.runOutsideAngular(() => {
          if (!result || !ForesightManager.instance.registeredElements.has(element)) {
            return
          }

          ForesightManager.instance.replaceElementOptions(element, {
            ...optionsRef,
            callback,
          })
        })
      },
      unregister: () => {
        if (!result) {
          return
        }

        const current = result
        result = null
        unsubscribe?.()
        unsubscribe = null
        this.zone.runOutsideAngular(() => current.unregister())
        setState(UNREGISTERED_STATE)
      },
      getSnapshot: () => result?.getSnapshot() ?? UNREGISTERED_STATE,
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
