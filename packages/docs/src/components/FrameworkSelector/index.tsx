import React, { useEffect, useRef, useState } from "react"
import { useHistory, useLocation } from "@docusaurus/router"
import { useActiveVersion } from "@docusaurus/plugin-content-docs/client"
import styles from "./styles.module.css"

type FrameworkId = "js" | "react" | "vue" | "angular" | "astro" | "svelte"

const ROOTS: Record<FrameworkId, string> = {
  js: "/getting-started/what-is-foresightjs",
  react: "/react/what-is-foresightjs",
  vue: "/vue/what-is-foresightjs",
  angular: "/angular/what-is-foresightjs",
  astro: "/astro/what-is-foresightjs",
  svelte: "/svelte/what-is-foresightjs",
}

// Paths relative to the docs version root. When switching frameworks from one
// of these, the selector navigates to the equivalent page instead of the root.
// A target missing from a row or from the active version falls back to its root.
const EQUIVALENTS: Array<Partial<Record<FrameworkId, string>>> = [
  {
    js: "/getting-started/what-is-foresightjs",
    react: "/react/what-is-foresightjs",
    vue: "/vue/what-is-foresightjs",
    angular: "/angular/what-is-foresightjs",
    astro: "/astro/what-is-foresightjs",
    svelte: "/svelte/what-is-foresightjs",
  },
  {
    js: "/getting-started/initialize-the-manager",
    react: "/react/initialize-the-manager",
    vue: "/vue/initialize-the-manager",
    angular: "/angular/initialize-the-manager",
    astro: "/astro/initialize-the-manager",
    svelte: "/svelte/initialize-the-manager",
  },
  {
    js: "/getting-started/quick-start",
    react: "/react/quick-start",
    vue: "/vue/quick-start",
    angular: "/angular/quick-start",
    astro: "/astro/quick-start",
    svelte: "/svelte/quick-start",
  },
  {
    js: "/getting-started/typescript",
    react: "/react/typescript",
    vue: "/vue/typescript",
    angular: "/angular/typescript",
    astro: "/astro/typescript",
    svelte: "/svelte/typescript",
  },
  {
    js: "/configuration/global-settings",
    react: "/react/configuration/global-settings",
    vue: "/vue/configuration/global-settings",
    angular: "/angular/configuration/global-settings",
    astro: "/astro/configuration/global-settings",
    svelte: "/svelte/configuration/global-settings",
  },
  {
    js: "/configuration/registration-options",
    react: "/react/configuration/registration-options",
    vue: "/vue/configuration/registration-options",
    angular: "/angular/configuration/registration-options",
    astro: "/astro/configuration/registration-options",
    svelte: "/svelte/configuration/registration-options",
  },
  {
    js: "/events",
    react: "/react/events",
    vue: "/vue/events",
    angular: "/angular/events",
    astro: "/astro/events",
    svelte: "/svelte/events",
  },
  {
    js: "/debugging/devtools",
    react: "/react/devtools",
    vue: "/vue/devtools",
    angular: "/angular/devtools",
    astro: "/astro/devtools",
    svelte: "/svelte/devtools",
  },
  {
    js: "/debugging/static-properties",
    react: "/react/static-properties",
    vue: "/vue/static-properties",
    angular: "/angular/static-properties",
    astro: "/astro/static-properties",
    svelte: "/svelte/static-properties",
  },
  {
    js: "/migrating-to-v5",
    react: "/react/migrating-to-v5",
    vue: "/vue/migrating-to-v5",
    angular: "/angular/migrating-to-v5",
    astro: "/astro/migrating-to-v5",
  },
  {
    js: "/migrating-to-v4",
    react: "/react/migrating-to-v4",
    vue: "/vue/migrating-to-v4",
    angular: "/angular/migrating-to-v4",
  },
  {
    js: "/Behind_the_Scenes",
    react: "/react/behind-the-scenes",
    vue: "/vue/behind-the-scenes",
    angular: "/angular/behind-the-scenes",
    astro: "/astro/behind-the-scenes",
    svelte: "/svelte/behind-the-scenes",
  },
  {
    js: "/ai-context",
    react: "/react/ai-context",
    vue: "/vue/ai-context",
    angular: "/angular/ai-context",
    astro: "/astro/ai-context",
    svelte: "/svelte/ai-context",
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
  { id: "angular", label: "Angular", Icon: AngularIcon },
  { id: "astro", label: "Astro", Icon: AstroIcon },
]

const detectFramework = (pathname: string): FrameworkId => {
  if (pathname.startsWith("/react/")) {
    return "react"
  }

  if (pathname.startsWith("/vue/")) {
    return "vue"
  }

  if (pathname.startsWith("/angular/")) {
    return "angular"
  }

  if (pathname.startsWith("/astro/")) {
    return "astro"
  }

  if (pathname.startsWith("/svelte/")) {
    return "svelte"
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

  const version = useActiveVersion(undefined)

  if (!version) {
    return null
  }

  const docPaths = new Set(version.docs.map(doc => doc.path))
  const frameworks = FRAMEWORKS.filter(f => docPaths.has(version.path + ROOTS[f.id]))
  const relativePath = pathname.slice(version.path.length).replace(/\/$/, "")
  const current = FRAMEWORKS.find(f => f.id === detectFramework(relativePath))!

  const switchFramework = (next: FrameworkId) => {
    setOpen(false)

    if (next === current.id) {
      return
    }

    const equivalent = EQUIVALENTS.find(row => row[current.id] === relativePath)?.[next]
    const target = equivalent && docPaths.has(version.path + equivalent) ? equivalent : ROOTS[next]
    history.push(version.path + target)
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
          {frameworks.map(({ id, label, Icon }) => (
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
