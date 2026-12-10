import type { SidebarsConfig } from "@docusaurus/plugin-content-docs"

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

/**
 * One sidebar per framework. The FrameworkSelector component
 * (src/components/FrameworkSelector) switches between them by navigating to
 * the equivalent page in the target tree. JavaScript (core) is the default
 * tree and keeps the historical URLs; it must stay named `tutorialSidebar`
 * because the navbar item and the versioned (3.x) sidebars reference that id.
 */
const sidebars: SidebarsConfig = {
  tutorialSidebar: [
    {
      type: "category",
      label: "Getting Started",
      items: [
        "getting-started/what-is-foresightjs",
        "getting-started/prediction-strategies",
        "getting-started/quick-start",
      ],
    },
    {
      type: "category",
      label: "Configuration",
      items: ["configuration/global-settings", "configuration/registration-options"],
    },
    "getting-started/typescript",
    "other-frameworks",
    "migrating-to-v4",
    "events",
    {
      type: "category",
      label: "Debugging",
      items: ["debugging/devtools", "debugging/static-properties"],
    },
    "ai-context",
  ],
  reactSidebar: [
    {
      type: "category",
      label: "Getting Started",
      items: ["react/what-is-foresightjs", "react/prediction-strategies", "react/quick-start"],
    },
    {
      type: "category",
      label: "API",
      items: ["react/useForesight", "react/foresight-component", "react/useForesightEvent"],
    },
    {
      type: "category",
      label: "Guides",
      items: ["react/nextjs", "react/react-router", "react/preact"],
    },
    {
      type: "category",
      label: "Configuration",
      items: ["react/configuration/global-settings", "react/configuration/registration-options"],
    },
    "react/typescript",
    "react/migrating-to-v4",
    "react/events",
    {
      type: "category",
      label: "Debugging",
      items: ["react/devtools", "react/static-properties"],
    },
    "react/ai-context",
  ],
  vueSidebar: [
    {
      type: "category",
      label: "Getting Started",
      items: ["vue/what-is-foresightjs", "vue/prediction-strategies", "vue/quick-start"],
    },
    {
      type: "category",
      label: "API",
      items: [
        "vue/directive",
        "vue/useForesight",
        "vue/foresight-component",
        "vue/useForesightEvent",
      ],
    },
    {
      type: "category",
      label: "Configuration",
      items: ["vue/configuration/global-settings", "vue/configuration/registration-options"],
    },
    "vue/typescript",
    "vue/migrating-to-v4",
    "vue/events",
    {
      type: "category",
      label: "Debugging",
      items: ["vue/devtools", "vue/static-properties"],
    },
    "vue/ai-context",
  ],
  svelteSidebar: [
    {
      type: "category",
      label: "Getting Started",
      items: ["svelte/what-is-foresightjs", "svelte/prediction-strategies", "svelte/quick-start"],
    },
    {
      type: "category",
      label: "API",
      items: ["svelte/foresight", "svelte/useForesight", "svelte/useForesightEvent"],
    },
    {
      type: "category",
      label: "Guides",
      items: ["svelte/sveltekit"],
    },
    {
      type: "category",
      label: "Configuration",
      items: ["svelte/configuration/global-settings", "svelte/configuration/registration-options"],
    },
    "svelte/typescript",
    "svelte/events",
    {
      type: "category",
      label: "Debugging",
      items: ["svelte/devtools", "svelte/static-properties"],
    },
    "svelte/ai-context",
  ],
  solidSidebar: [
    {
      type: "category",
      label: "Getting Started",
      items: ["solid/what-is-foresightjs", "solid/prediction-strategies", "solid/quick-start"],
    },
    {
      type: "category",
      label: "API",
      items: ["solid/foresight", "solid/useForesight", "solid/useForesightEvent"],
    },
    {
      type: "category",
      label: "Guides",
      items: ["solid/solid-router"],
    },
    {
      type: "category",
      label: "Configuration",
      items: ["solid/configuration/global-settings", "solid/configuration/registration-options"],
    },
    "solid/typescript",
    "solid/events",
    {
      type: "category",
      label: "Debugging",
      items: ["solid/devtools", "solid/static-properties"],
    },
    "solid/ai-context",
  ],
  litSidebar: [
    {
      type: "category",
      label: "Getting Started",
      items: ["lit/what-is-foresightjs", "lit/prediction-strategies", "lit/quick-start"],
    },
    {
      type: "category",
      label: "API",
      items: ["lit/foresight", "lit/ForesightController", "lit/ForesightEventController"],
    },
    {
      type: "category",
      label: "Guides",
      items: ["lit/ssr"],
    },
    {
      type: "category",
      label: "Configuration",
      items: ["lit/configuration/global-settings", "lit/configuration/registration-options"],
    },
    "lit/typescript",
    "lit/events",
    {
      type: "category",
      label: "Debugging",
      items: ["lit/devtools", "lit/static-properties"],
    },
    "lit/ai-context",
  ],
  angularSidebar: [
    {
      type: "category",
      label: "Getting Started",
      items: [
        "angular/what-is-foresightjs",
        "angular/prediction-strategies",
        "angular/quick-start",
      ],
    },
    {
      type: "category",
      label: "API",
      items: [
        "angular/directive",
        "angular/foresight-service",
        "angular/foresight-component",
        "angular/injectForesightEvent",
      ],
    },
    {
      type: "category",
      label: "Configuration",
      items: [
        "angular/configuration/global-settings",
        "angular/configuration/registration-options",
      ],
    },
    "angular/typescript",
    "angular/migrating-to-v4",
    "angular/events",
    {
      type: "category",
      label: "Debugging",
      items: ["angular/devtools", "angular/static-properties"],
    },
    "angular/ai-context",
  ],
  astroSidebar: [
    {
      type: "category",
      label: "Getting Started",
      items: ["astro/what-is-foresightjs", "astro/prediction-strategies", "astro/quick-start"],
    },
    {
      type: "category",
      label: "API",
      items: [
        "astro/integration",
        "astro/data-attributes",
        "astro/foresight-link",
        "astro/register-foresight",
      ],
    },
    {
      type: "category",
      label: "Configuration",
      items: ["astro/configuration/global-settings", "astro/configuration/registration-options"],
    },
    "astro/typescript",
    "astro/events",
    {
      type: "category",
      label: "Debugging",
      items: ["astro/devtools", "astro/static-properties"],
    },
    "astro/ai-context",
  ],
}

export default sidebars
