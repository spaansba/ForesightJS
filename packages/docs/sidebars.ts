import type { SidebarsConfig } from "@docusaurus/plugin-content-docs"

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

const sidebars: SidebarsConfig = {
  tutorialSidebar: [
    {
      type: "category",
      label: "Getting Started",
      items: [
        "getting-started/what-is-foresightjs",
        "getting-started/quick-start",
        "getting-started/initialize-the-manager",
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
          items: [
            "react/installation",
            "react/quick-start",
            "react/useForesight",
            "react/foresight-component",
            "react/useForesightEvent",
            "react/nextjs",
            "react/react-router",
          ],
        },
        {
          type: "category",
          label: "Vue",
          items: [
            "vue/installation",
            "vue/quick-start",
            "vue/directive",
            "vue/useForesight",
            "vue/foresight-component",
            "vue/useForesightEvent",
          ],
        },
        {
          type: "category",
          label: "Svelte",
          items: [
            "svelte/installation",
            "svelte/quick-start",
            "svelte/foresight",
            "svelte/useForesight",
            "svelte/useForesightEvent",
            "svelte/sveltekit",
          ],
        },
        {
          type: "category",
          label: "Angular",
          items: [
            "angular/installation",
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
          items: [
            "astro/installation",
            "astro/quick-start",
            "astro/integration",
            "astro/data-attributes",
            "astro/foresight-link",
            "astro/register-foresight",
          ],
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
    "behind-the-scenes",
    {
      type: "category",
      label: "Migration Guides",
      items: ["migrating-to-v5", "migrating-to-v4"],
    },
    "ai-context",
  ],
}

export default sidebars
