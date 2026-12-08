import { fileURLToPath } from "node:url"
import { defineConfig, lazyPlugins } from "vite-plus"
import { svelte } from "@sveltejs/vite-plugin-svelte"

export default defineConfig({
  plugins: lazyPlugins(() => [svelte()]),
  resolve: {
    alias: {
      "js.foresight": fileURLToPath(new URL("../js.foresight/src/index.ts", import.meta.url)),
    },
  },
  test: {
    globals: true,
    projects: [
      {
        extends: true,
        resolve: { conditions: ["browser"] },
        test: {
          name: "browser",
          environment: "jsdom",
          include: ["tests/**/*.test.svelte.ts"],
          setupFiles: ["../js.foresight/test-env.ts"],
        },
      },
      {
        extends: true,
        test: {
          name: "ssr",
          environment: "node",
          include: ["tests/ssr.test.ts"],
        },
      },
    ],
  },
})
