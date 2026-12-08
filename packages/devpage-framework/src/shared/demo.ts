import {
  ForesightManager,
  type ForesightElementState,
  type ForesightRegisterOptionsWithoutElement,
} from "js.foresight"
import { createStore } from "./store"

const FLAG_DEFAULTS = {
  isResized: true,
  isRemoved: false,
  isVisible: true,
  isEnabled: true,
  isWideHitSlop: false,
  isToggleMounted: true,
}

type Flag = keyof typeof FLAG_DEFAULTS

export const demoState = createStore({ reactivateAfter: 5000, ...FLAG_DEFAULTS })

export type DemoState = ReturnType<typeof demoState.get>

export const resetDemo = () => {
  const manager = ForesightManager.instance
  for (const element of manager.registeredElements.keys()) {
    manager.reactivate(element)
  }

  demoState.set(FLAG_DEFAULTS)
}

const flip = (flag: Flag) => {
  const patch: Partial<DemoState> = {}
  patch[flag] = !demoState.get()[flag]
  demoState.set(patch)
}

export const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms))

const randomDelay = () => sleep(Math.random() * 1000)

const failAfterDelay = async () => {
  await randomDelay()
  throw new Error("Test error - callback always fails")
}

export type Row = { label: string; value: string; on: boolean }

export const statsRows = (
  state: Pick<ForesightElementState, "isPredicted" | "hitCount" | "isCallbackRunning" | "status">
): Row[] => [
  { label: "predicted", value: state.isPredicted ? "yes" : "no", on: state.isPredicted },
  { label: "hits", value: String(state.hitCount), on: state.hitCount > 0 },
  {
    label: "cb running",
    value: state.isCallbackRunning ? "yes" : "no",
    on: state.isCallbackRunning,
  },
  { label: "status", value: state.status ?? "-", on: !!state.status },
]

export type ButtonSpec = {
  className: string
  label: string
  labelClass?: string
  options: ForesightRegisterOptionsWithoutElement
}

type ButtonLook = Omit<ButtonSpec, "options" | "label"> & { label?: string }

type Toggle = { flag: Flag; label: string }

type Card = {
  title: string
  description?: string
  toggle?: Toggle
  mounted?: (state: DemoState) => boolean
  visible?: (state: DemoState) => boolean
  button: (state: DemoState) => ButtonLook & { options: ForesightRegisterOptionsWithoutElement }
}

export type Section = { title: string; toggle?: Toggle; cards: Card[] }

const viewToggle = (toggle: Toggle | undefined, state: DemoState) =>
  toggle && {
    label: `${toggle.label}: ${state[toggle.flag] ? "on" : "off"}`,
    flip: () => flip(toggle.flag),
  }

export const viewSections = (sections: Section[], state: DemoState) =>
  sections.map(section => ({
    title: section.title,
    toggle: viewToggle(section.toggle, state),
    cards: section.cards.map(card => {
      const { options, label, ...look } = card.button(state)

      return {
        title: card.title,
        description: card.description,
        toggle: viewToggle(card.toggle, state),
        mounted: card.mounted?.(state) ?? true,
        visible: card.visible?.(state) ?? true,
        button: {
          ...look,
          label: label ?? options.name ?? "Unnamed",
          options: { reactivateAfter: state.reactivateAfter, ...options },
        } satisfies ButtonSpec,
      }
    }),
  }))

export type SectionView = ReturnType<typeof viewSections>[number]
export type CardView = SectionView["cards"][number]

const resizeCard = (
  title: string,
  description: string,
  name: string,
  look: (isResized: boolean) => ButtonLook
): Card => ({
  title,
  description,
  button: state => {
    const { className, ...rest } = look(state.isResized)

    return {
      ...rest,
      className: `${className} text-white transition-all duration-500`,
      options: { name: `resizeable-${name}`, hitSlop: 30, callback: randomDelay },
    }
  },
})

export const ELEMENT_SECTIONS: Section[] = [
  {
    title: "Resizable elements",
    toggle: { flag: "isResized", label: "Resize" },
    cards: [
      resizeCard("Size change", "Width/height classes change.", "size-change", on => ({
        className: `${on ? "size-40" : "size-20"} bg-green-600`,
      })),
      resizeCard("Border change", "Border width affects boundaries.", "border-change", on => ({
        className: `${on ? "border-8" : "border-2"} box-content size-20 bg-purple-600 border-purple-800`,
      })),
      resizeCard("Content change", "Inner text grows the box.", "content-change", on => ({
        className: "min-w-20 min-h-20 max-w-40 bg-red-600 px-3 py-2",
        label: on ? "Much longer button text that causes expansion" : "Click",
      })),
      resizeCard("Font size change", "Font size affects element size.", "font-change", on => ({
        className: "min-w-20 min-h-20 bg-yellow-600",
        label: "Button",
        labelClass: `font-bold ${on ? "text-4xl" : "text-sm"}`,
      })),
      resizeCard("Transform scale", "Scale does not change layout.", "transform-scale", on => ({
        className: `${on ? "scale-150" : "scale-100"} size-20 bg-indigo-600`,
      })),
      resizeCard("Asymmetric resize", "Width/height swap.", "asymmetric", on => ({
        className: `${on ? "w-32 h-12" : "w-12 h-32"} bg-teal-600`,
      })),
      resizeCard("Max width", "max-width constraint changes.", "max-width", on => ({
        className: `${on ? "max-w-none" : "max-w-20"} w-48 h-20 bg-orange-600`,
      })),
    ],
  },
  {
    title: "Removable elements",
    toggle: { flag: "isRemoved", label: "Remove" },
    cards: [
      {
        title: "Removable",
        description: "Unmounting unregisters the element.",
        mounted: state => !state.isRemoved,
        button: () => ({
          className: "size-40 bg-teal-600 text-white",
          options: { name: "removeable", hitSlop: 0, callback: randomDelay },
        }),
      },
    ],
  },
  {
    title: "Visibility elements",
    toggle: { flag: "isVisible", label: "Visible" },
    cards: [
      {
        title: "Visibility",
        description: "Toggles via CSS only, MutationObserver should not unregister.",
        visible: state => state.isVisible,
        button: () => ({
          className: "size-40 bg-blue-400 text-white",
          options: { name: "visibility", hitSlop: 0, callback: randomDelay },
        }),
      },
    ],
  },
  {
    title: "Reactive options",
    cards: [
      {
        title: "Enabled",
        description: "Toggling enabled registers/unregisters in place.",
        toggle: { flag: "isEnabled", label: "enabled" },
        button: state => ({
          className: `size-40 ${state.isEnabled ? "bg-teal-200" : "bg-gray-300 text-gray-500"}`,
          label: state.isEnabled ? "enabled" : "disabled",
          options: {
            name: "enabled",
            hitSlop: 20,
            enabled: state.isEnabled,
            callback: randomDelay,
          },
        }),
      },
      {
        title: "Dynamic hitSlop",
        description: "Grows the hitbox without re-registering.",
        toggle: { flag: "isWideHitSlop", label: "wide hitSlop" },
        button: state => {
          const hitSlop = state.isWideHitSlop ? 100 : 20

          return {
            className: "size-40 bg-indigo-200",
            label: `hit-slop (${hitSlop}px)`,
            options: { name: "hit-slop", hitSlop, callback: randomDelay },
          }
        },
      },
    ],
  },
  {
    title: "Edge cases",
    cards: [
      {
        title: "Error in callback",
        description: "Callback throws after a random delay.",
        button: () => ({
          className: "size-40 bg-red-500 text-white",
          options: { name: "callback error", hitSlop: 20, callback: failAfterDelay },
        }),
      },
      {
        title: "Unnamed",
        description: "Element registered without a name.",
        button: () => ({
          className: "size-40 bg-neutral-700 text-white",
          options: { hitSlop: 20, callback: randomDelay },
        }),
      },
    ],
  },
]

const eventCard = (
  title: string,
  name: string,
  color: string,
  callback: () => Promise<void>
): Card => ({
  title,
  button: () => ({
    className: `size-28 text-xs border border-gray-300 ${color}`,
    label: title,
    options: {
      name,
      callback,
      hitSlop: 20,
      reactivateAfter: 2000,
      meta: { href: `/events#${name}` },
    },
  }),
})

export const EVENT_SECTIONS: Section[] = [
  {
    title: "Interactive elements",
    cards: [
      eventCard("Fast callback", "fast-callback", "bg-green-200", () => sleep(50)),
      eventCard("Slow callback", "slow-callback", "bg-amber-200", () => sleep(1500)),
      eventCard("Error callback", "error-callback", "bg-red-200", failAfterDelay),
      {
        ...eventCard("Toggleable", "toggleable", "bg-blue-200", () => sleep(50)),
        toggle: { flag: "isToggleMounted", label: "mounted" },
        mounted: state => state.isToggleMounted,
      },
    ],
  },
]

export const clampCount = (value: number) => Math.max(1, Math.min(10000, value || 1))
