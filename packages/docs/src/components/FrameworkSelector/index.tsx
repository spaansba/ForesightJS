import React, { useEffect, useRef, useState } from "react"
import { useHistory, useLocation } from "@docusaurus/router"
import styles from "./styles.module.css"

type FrameworkId = "js" | "react" | "vue" | "angular" | "astro" | "svelte" | "solid" | "lit"

const ROOTS: Record<FrameworkId, string> = {
  js: "/docs/getting-started/what-is-foresightjs",
  react: "/docs/react/what-is-foresightjs",
  vue: "/docs/vue/what-is-foresightjs",
  angular: "/docs/angular/what-is-foresightjs",
  astro: "/docs/astro/what-is-foresightjs",
  svelte: "/docs/svelte/what-is-foresightjs",
  solid: "/docs/solid/what-is-foresightjs",
  lit: "/docs/lit/what-is-foresightjs",
}

// Pages that exist in every framework tree. When switching frameworks from one
// of these, the selector navigates to the equivalent page instead of the root.
// A framework missing from a row (e.g. astro has no migration page) falls back
// to its root.
const EQUIVALENTS: Array<Partial<Record<FrameworkId, string>>> = [
  {
    js: "/docs/getting-started/what-is-foresightjs",
    react: "/docs/react/what-is-foresightjs",
    vue: "/docs/vue/what-is-foresightjs",
    angular: "/docs/angular/what-is-foresightjs",
    astro: "/docs/astro/what-is-foresightjs",
    svelte: "/docs/svelte/what-is-foresightjs",
    solid: "/docs/solid/what-is-foresightjs",
    lit: "/docs/lit/what-is-foresightjs",
  },
  {
    js: "/docs/getting-started/quick-start",
    react: "/docs/react/quick-start",
    vue: "/docs/vue/quick-start",
    angular: "/docs/angular/quick-start",
    astro: "/docs/astro/quick-start",
    svelte: "/docs/svelte/quick-start",
    solid: "/docs/solid/quick-start",
    lit: "/docs/lit/quick-start",
  },
  {
    js: "/docs/getting-started/typescript",
    react: "/docs/react/typescript",
    vue: "/docs/vue/typescript",
    angular: "/docs/angular/typescript",
    astro: "/docs/astro/typescript",
    svelte: "/docs/svelte/typescript",
    solid: "/docs/solid/typescript",
    lit: "/docs/lit/typescript",
  },
  {
    js: "/docs/configuration/global-settings",
    react: "/docs/react/configuration/global-settings",
    vue: "/docs/vue/configuration/global-settings",
    angular: "/docs/angular/configuration/global-settings",
    astro: "/docs/astro/configuration/global-settings",
    svelte: "/docs/svelte/configuration/global-settings",
    solid: "/docs/solid/configuration/global-settings",
    lit: "/docs/lit/configuration/global-settings",
  },
  {
    js: "/docs/configuration/registration-options",
    react: "/docs/react/configuration/registration-options",
    vue: "/docs/vue/configuration/registration-options",
    angular: "/docs/angular/configuration/registration-options",
    astro: "/docs/astro/configuration/registration-options",
    svelte: "/docs/svelte/configuration/registration-options",
    solid: "/docs/solid/configuration/registration-options",
    lit: "/docs/lit/configuration/registration-options",
  },
  {
    js: "/docs/events",
    react: "/docs/react/events",
    vue: "/docs/vue/events",
    angular: "/docs/angular/events",
    astro: "/docs/astro/events",
    svelte: "/docs/svelte/events",
    solid: "/docs/solid/events",
    lit: "/docs/lit/events",
  },
  {
    js: "/docs/debugging/devtools",
    react: "/docs/react/devtools",
    vue: "/docs/vue/devtools",
    angular: "/docs/angular/devtools",
    astro: "/docs/astro/devtools",
    svelte: "/docs/svelte/devtools",
    solid: "/docs/solid/devtools",
    lit: "/docs/lit/devtools",
  },
  {
    js: "/docs/debugging/static-properties",
    react: "/docs/react/static-properties",
    vue: "/docs/vue/static-properties",
    angular: "/docs/angular/static-properties",
    astro: "/docs/astro/static-properties",
    svelte: "/docs/svelte/static-properties",
    solid: "/docs/solid/static-properties",
    lit: "/docs/lit/static-properties",
  },
  {
    js: "/docs/migrating-to-v4",
    react: "/docs/react/migrating-to-v4",
    vue: "/docs/vue/migrating-to-v4",
    angular: "/docs/angular/migrating-to-v4",
  },
  {
    js: "/docs/getting-started/prediction-strategies",
    react: "/docs/react/prediction-strategies",
    vue: "/docs/vue/prediction-strategies",
    angular: "/docs/angular/prediction-strategies",
    astro: "/docs/astro/prediction-strategies",
    svelte: "/docs/svelte/prediction-strategies",
    solid: "/docs/solid/prediction-strategies",
    lit: "/docs/lit/prediction-strategies",
  },
  {
    js: "/docs/ai-context",
    react: "/docs/react/ai-context",
    vue: "/docs/vue/ai-context",
    angular: "/docs/angular/ai-context",
    astro: "/docs/astro/ai-context",
    svelte: "/docs/svelte/ai-context",
    solid: "/docs/solid/ai-context",
    lit: "/docs/lit/ai-context",
  },
]

const JsIcon = () => {
  return (
    <svg className={styles.icon} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="5" fill="#f7df1e" />
      <text
        x="16"
        y="23"
        textAnchor="middle"
        fontSize="15"
        fontWeight="700"
        fontFamily="sans-serif"
        fill="#000"
      >
        JS
      </text>
    </svg>
  )
}

const ReactIcon = () => {
  return (
    <svg className={styles.icon} viewBox="-11.5 -10.23174 23 20.46348" aria-hidden="true">
      <circle r="2.05" fill="#61dafb" />
      <g stroke="#61dafb" strokeWidth="1" fill="none">
        <ellipse rx="11" ry="4.2" />
        <ellipse rx="11" ry="4.2" transform="rotate(60)" />
        <ellipse rx="11" ry="4.2" transform="rotate(120)" />
      </g>
    </svg>
  )
}

const VueIcon = () => {
  return (
    <svg className={styles.icon} viewBox="0 0 256 221" aria-hidden="true">
      <path fill="#41b883" d="M204.8 0H256L128 220.8 0 0h97.92L128 51.2 157.44 0Z" />
      <path fill="#35495e" d="M50.56 0 128 133.12 204.8 0h-47.36L128 51.2 97.92 0Z" />
    </svg>
  )
}

const AngularIcon = () => {
  return (
    <svg className={styles.icon} viewBox="0 0 32 32" aria-hidden="true">
      <path fill="#dd0031" d="M16 2 3 6.6l2 17.1L16 30l11-6.3 2-17.1L16 2Z" />
      <path fill="#c3002f" d="M16 2v28l11-6.3 2-17.1L16 2Z" />
      <path fill="#fff" d="M16 6.1 7.9 24.2h3l1.6-4h7l1.6 4h3L16 6.1Zm2.5 11.7h-5l2.5-6 2.5 6Z" />
    </svg>
  )
}

const SvelteIcon = () => {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#ff3e00"
        d="M10.354 21.125a4.44 4.44 0 0 1-4.765-1.767 4.109 4.109 0 0 1-.703-3.107 3.898 3.898 0 0 1 .134-.522l.105-.321.287.21a7.21 7.21 0 0 0 2.186 1.092l.208.063-.02.208a1.253 1.253 0 0 0 .226.83 1.337 1.337 0 0 0 1.435.533 1.231 1.231 0 0 0 .343-.15l5.59-3.562a1.164 1.164 0 0 0 .524-.778 1.242 1.242 0 0 0-.211-.937 1.338 1.338 0 0 0-1.435-.533 1.23 1.23 0 0 0-.343.15l-2.133 1.36a4.078 4.078 0 0 1-1.135.499 4.44 4.44 0 0 1-4.765-1.766 4.108 4.108 0 0 1-.702-3.108 3.855 3.855 0 0 1 1.742-2.582l5.589-3.563a4.072 4.072 0 0 1 1.135-.499 4.44 4.44 0 0 1 4.765 1.767 4.109 4.109 0 0 1 .703 3.107 3.943 3.943 0 0 1-.134.522l-.105.321-.286-.21a7.204 7.204 0 0 0-2.187-1.093l-.208-.063.02-.207a1.255 1.255 0 0 0-.226-.831 1.337 1.337 0 0 0-1.435-.532 1.231 1.231 0 0 0-.343.15L8.62 9.368a1.162 1.162 0 0 0-.524.778 1.24 1.24 0 0 0 .211.937 1.338 1.338 0 0 0 1.435.533 1.235 1.235 0 0 0 .344-.151l2.132-1.36a4.067 4.067 0 0 1 1.135-.498 4.44 4.44 0 0 1 4.765 1.766 4.108 4.108 0 0 1 .702 3.108 3.857 3.857 0 0 1-1.742 2.583l-5.589 3.562a4.072 4.072 0 0 1-1.135.499m10.358-17.95C18.484-.015 14.082-.96 10.9 1.068L5.31 4.63a6.412 6.412 0 0 0-2.896 4.295 6.753 6.753 0 0 0 .666 4.336 6.43 6.43 0 0 0-.96 2.396 6.833 6.833 0 0 0 1.168 5.167c2.229 3.19 6.63 4.135 9.812 2.108l5.59-3.562a6.41 6.41 0 0 0 2.896-4.295 6.756 6.756 0 0 0-.665-4.336 6.429 6.429 0 0 0 .958-2.396 6.831 6.831 0 0 0-1.167-5.168Z"
      />
    </svg>
  )
}

const SolidIcon = () => {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4f88c6"
        d="M11.558.788A9.082 9.082 0 0 0 9.776.99l-.453.15c-.906.303-1.656.755-2.1 1.348l-.301.452-2.035 3.528c.426-.387.974-.698 1.643-.894h.001l.613-.154h.001a8.82 8.82 0 0 1 1.777-.206c2.916-.053 6.033 1.148 8.423 2.36 2.317 1.175 3.888 2.32 3.987 2.39L24 5.518c-.082-.06-1.66-1.21-3.991-2.386-2.393-1.206-5.521-2.396-8.45-2.343zM8.924 5.366a8.634 8.634 0 0 0-1.745.203l-.606.151c-1.278.376-2.095 1.16-2.43 2.108-.334.948-.188 2.065.487 3.116.33.43.747.813 1.216 1.147L12.328 10h.001a6.943 6.943 0 0 1 6.013 1.013l2.844-.963c-.17-.124-1.663-1.2-3.91-2.34-2.379-1.206-5.479-2.396-8.352-2.344zm5.435 4.497a6.791 6.791 0 0 0-1.984.283L2.94 13.189 0 18.334l9.276-2.992a6.945 6.945 0 0 1 7.408 2.314v.001c.695.903.89 1.906.66 2.808l2.572-4.63c.595-1.041.45-2.225-.302-3.429a6.792 6.792 0 0 0-5.255-2.543zm-3.031 5.341a6.787 6.787 0 0 0-2.006.283L.008 18.492c.175.131 2.02 1.498 4.687 2.768 2.797 1.332 6.37 2.467 9.468 1.712l.454-.152h.002c1.278-.376 2.134-1.162 2.487-2.09.353-.93.207-2.004-.541-2.978a6.791 6.791 0 0 0-5.237-2.548z"
      />
    </svg>
  )
}

const LitIcon = () => {
  return (
    <svg className={styles.icon} viewBox="0 0 160 200" aria-hidden="true">
      <path fill="#00e8ff" d="m40 120 20-60 80 80-40 40-20-20z" />
      <path fill="#283198" d="M80 160V80l40-40v80M0 160l40 40 20-40-20-40H0" />
      <path fill="#324fff" d="M40 120V40L80 0v80M120 200v-80l40-40v80M0 160V80l40 40" />
      <path fill="#0ff" d="M40 200v-80l40 40" />
    </svg>
  )
}

const AstroIcon = () => {
  return (
    <svg className={styles.icon} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="5" fill="#17191e" />
      <g transform="translate(4 4)">
        <path
          fill="#ff5d01"
          d="M16.074 16.86c-.72.616-2.157 1.035-3.812 1.035-2.032 0-3.735-.632-4.187-1.483-.161.488-.198 1.046-.198 1.402 0 0-.106 1.75 1.111 2.968 0-.632.512-1.145 1.144-1.145 1.083 0 1.081.945 1.08 1.712v.069c0 1.163.711 2.161 1.723 2.582a2.32 2.32 0 0 1-.236-1.029c0-1.11.652-1.523 1.41-2.003.602-.383 1.272-.807 1.733-1.66a3.129 3.129 0 0 0 .378-1.494 3.14 3.14 0 0 0-.146-.954z"
        />
        <path
          fill="#fff"
          d="M15.551.6c.196.244.296.572.496 1.229l4.368 14.347a11.633 11.633 0 0 0-3.339-1.131L14.232 5.44a.37.37 0 0 0-.71.002l-2.81 9.6a11.62 11.62 0 0 0-3.354 1.133L11.747 1.82c.2-.653.3-.98.496-1.222a1.606 1.606 0 0 1 .65-.482c.291-.116.633-.116 1.318-.116h.538c.686 0 1.028 0 1.32.117.264.106.487.272.65.483z"
        />
      </g>
    </svg>
  )
}

const FRAMEWORKS: Array<{ id: FrameworkId; label: string; Icon: () => React.ReactNode }> = [
  { id: "js", label: "JavaScript", Icon: JsIcon },
  { id: "react", label: "React", Icon: ReactIcon },
  { id: "vue", label: "Vue", Icon: VueIcon },
  { id: "svelte", label: "Svelte", Icon: SvelteIcon },
  { id: "solid", label: "Solid", Icon: SolidIcon },
  { id: "lit", label: "Lit", Icon: LitIcon },
  { id: "angular", label: "Angular", Icon: AngularIcon },
  { id: "astro", label: "Astro", Icon: AstroIcon },
]

const detectFramework = (pathname: string): FrameworkId => {
  if (pathname.startsWith("/docs/react/")) {
    return "react"
  }

  if (pathname.startsWith("/docs/vue/")) {
    return "vue"
  }

  if (pathname.startsWith("/docs/angular/")) {
    return "angular"
  }

  if (pathname.startsWith("/docs/astro/")) {
    return "astro"
  }

  if (pathname.startsWith("/docs/svelte/")) {
    return "svelte"
  }

  if (pathname.startsWith("/docs/solid/")) {
    return "solid"
  }

  if (pathname.startsWith("/docs/lit/")) {
    return "lit"
  }

  return "js"
}

export default function FrameworkSelector(): React.ReactNode {
  const { pathname } = useLocation()
  const history = useHistory()
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) {
      return
    }

    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false)
      }
    }

    document.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)

    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [open])

  // Only the current version has per-framework trees
  if (/^\/docs\/\d/.test(pathname)) {
    return null
  }

  const current = FRAMEWORKS.find(f => f.id === detectFramework(pathname))!

  const switchFramework = (next: FrameworkId) => {
    setOpen(false)

    if (next === current.id) {
      return
    }

    const path = pathname.replace(/\/$/, "")
    const equivalent = EQUIVALENTS.find(row => row[current.id] === path)
    history.push(equivalent?.[next] ?? ROOTS[next])
  }

  return (
    <div className={styles.wrapper} ref={rootRef}>
      <button
        type="button"
        className={styles.trigger}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Framework: ${current.label}`}
        onClick={() => setOpen(o => !o)}
      >
        <current.Icon />
        <span className={styles.triggerLabel}>{current.label}</span>
        <span className={styles.caret} aria-hidden="true" />
      </button>
      {open && (
        <ul className={styles.menu} role="listbox" aria-label="Framework">
          {FRAMEWORKS.map(({ id, label, Icon }) => (
            <li key={id} role="option" aria-selected={id === current.id}>
              <button
                type="button"
                className={`${styles.item} ${id === current.id ? styles.itemActive : ""}`}
                onClick={() => switchFramework(id)}
              >
                <Icon />
                <span>{label}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
