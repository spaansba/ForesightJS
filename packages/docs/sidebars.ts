import type { SidebarsConfig } from "@docusaurus/plugin-content-docs"

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

const sidebars: SidebarsConfig = {
  tutorialSidebar: [
    {
      type: "category",
      label: "Getting Started",
      items: [
        "getting-started/what-is-foresightjs",
        "getting-started/prediction-strategies",
        "getting-started/quick-start",
        "getting-started/typescript",
      ],
    },
    {
      type: "category",
      label: "Frameworks",
      items: [
        {
          type: "category",
          label: "React",
          className: "sidebar-fw sidebar-fw--react",
          items: [
            "react/quick-start",
            "react/useForesight",
            "react/foresight-component",
            "react/useForesightEvent",
            "react/nextjs",
            "react/react-router",
            "react/tanstack-router",
          ],
        },
        {
          type: "category",
          label: "Vue",
          className: "sidebar-fw sidebar-fw--vue",
          items: [
            "vue/quick-start",
            "vue/directive",
            "vue/useForesight",
            "vue/foresight-component",
            "vue/useForesightEvent",
            "vue/nuxt",
          ],
        },
        {
          type: "category",
          label: "Svelte",
          className: "sidebar-fw sidebar-fw--svelte",
          items: [
            "svelte/quick-start",
            "svelte/foresight",
            "svelte/useForesight",
            "svelte/useForesightEvent",
            "svelte/sveltekit",
          ],
        },
        {
          type: "category",
          label: "Solid",
          className: "sidebar-fw sidebar-fw--solid",
          items: [
            "solid/quick-start",
            "solid/foresight",
            "solid/useForesight",
            "solid/useForesightEvent",
            "solid/solid-router",
          ],
        },
        {
          type: "category",
          label: "Lit",
          className: "sidebar-fw sidebar-fw--lit",
          items: [
            "lit/quick-start",
            "lit/foresight",
            "lit/ForesightController",
            "lit/ForesightEventController",
            "lit/ssr",
          ],
        },
        {
          type: "category",
          label: "Angular",
          className: "sidebar-fw sidebar-fw--angular",
          items: [
            "angular/quick-start",
            "angular/directive",
            "angular/foresight-service",
            "angular/foresight-component",
            "angular/injectForesightEvent",
          ],
        },
        {
          type: "category",
          label: "Astro",
          className: "sidebar-fw sidebar-fw--astro",
          items: [
            "astro/quick-start",
            "astro/integration",
            "astro/data-attributes",
            "astro/foresight-link",
            "astro/register-foresight",
          ],
        },
        {
          type: "doc",
          id: "react/preact",
          label: "Preact",
          className: "sidebar-fw sidebar-fw--preact",
        },
        "other-frameworks",
      ],
    },
    {
      type: "category",
      label: "Configuration",
      items: ["configuration/global-settings", "configuration/registration-options"],
    },
    "events",
    {
      type: "category",
      label: "Debugging",
      items: ["debugging/devtools", "debugging/static-properties"],
    },
    {
      type: "category",
      label: "Migration Guides",
      items: ["migrating-to-v5", "migrating-to-v4"],
    },
    "ai-context",
  ],
}

export default sidebars
