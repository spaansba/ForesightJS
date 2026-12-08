import type { SidebarsConfig } from "@docusaurus/plugin-content-docs"

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

/**
 * One sidebar per framework. The FrameworkSelector component
 * (src/components/FrameworkSelector) switches between them by navigating to
 * the equivalent page in the target tree. JavaScript (core) is the default
 * tree and keeps the historical URLs; it must stay named `tutorialSidebar`
 * because the navbar item and the versioned (4.2) sidebars reference that id.
 */
const sidebars: SidebarsConfig = {
  tutorialSidebar: [
    {
      type: "category",
      label: "Getting Started",
      items: [
        "getting-started/what-is-foresightjs",
        "getting-started/initialize-the-manager",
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
    "migrating-to-v5",
    "migrating-to-v4",
    "events",
    {
      type: "category",
      label: "Debugging",
      items: ["debugging/devtools", "debugging/static-properties"],
    },
    "behind-the-scenes",
    "ai-context",
  ],
  reactSidebar: [
    {
      type: "category",
      label: "Getting Started",
      items: [
        "react/what-is-foresightjs",
        "react/installation",
        "react/initialize-the-manager",
        "react/quick-start",
      ],
    },
    {
      type: "category",
      label: "API",
      items: ["react/useForesight", "react/foresight-component", "react/useForesightEvent"],
    },
    {
      type: "category",
      label: "Guides",
      items: ["react/nextjs", "react/react-router"],
    },
    {
      type: "category",
      label: "Configuration",
      items: ["react/configuration/global-settings", "react/configuration/registration-options"],
    },
    "react/typescript",
    "react/migrating-to-v5",
    "react/migrating-to-v4",
    "react/events",
    {
      type: "category",
      label: "Debugging",
      items: ["react/devtools", "react/static-properties"],
    },
    "react/behind-the-scenes",
    "react/ai-context",
  ],
  vueSidebar: [
    {
      type: "category",
      label: "Getting Started",
      items: [
        "vue/what-is-foresightjs",
        "vue/installation",
        "vue/initialize-the-manager",
        "vue/quick-start",
      ],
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
    "vue/migrating-to-v5",
    "vue/migrating-to-v4",
    "vue/events",
    {
      type: "category",
      label: "Debugging",
      items: ["vue/devtools", "vue/static-properties"],
    },
    "vue/behind-the-scenes",
    "vue/ai-context",
  ],
  svelteSidebar: [
    {
      type: "category",
      label: "Getting Started",
      items: [
        "svelte/what-is-foresightjs",
        "svelte/installation",
        "svelte/initialize-the-manager",
        "svelte/quick-start",
      ],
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
    "svelte/behind-the-scenes",
    "svelte/ai-context",
  ],
  angularSidebar: [
    {
      type: "category",
      label: "Getting Started",
      items: [
        "angular/what-is-foresightjs",
        "angular/installation",
        "angular/initialize-the-manager",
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
    "angular/migrating-to-v5",
    "angular/migrating-to-v4",
    "angular/events",
    {
      type: "category",
      label: "Debugging",
      items: ["angular/devtools", "angular/static-properties"],
    },
    "angular/behind-the-scenes",
    "angular/ai-context",
  ],
  astroSidebar: [
    {
      type: "category",
      label: "Getting Started",
      items: [
        "astro/what-is-foresightjs",
        "astro/installation",
        "astro/initialize-the-manager",
        "astro/quick-start",
      ],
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
    "astro/migrating-to-v5",
    "astro/events",
    {
      type: "category",
      label: "Debugging",
      items: ["astro/devtools", "astro/static-properties"],
    },
    "astro/behind-the-scenes",
    "astro/ai-context",
  ],
}

export default sidebars
