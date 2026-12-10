import { fileURLToPath } from "node:url"
import { defineConfig } from "vite-plus"
import { playwright } from "vite-plus/test/browser-playwright"

export default defineConfig({
  resolve: {
    alias: {
      "js.foresight": fileURLToPath(new URL("../js.foresight/src/index.ts", import.meta.url)),
    },
  },
  pack: {
    entry: ["src/index.ts"],
    format: ["esm"],
    dts: {
      compilerOptions: {
        declarationMap: true,
      },
    },
    clean: true,
    minify: true,
    outDir: "dist",
    deps: {
      neverBundle: ["js.foresight", /^lit(\/|$)/],
    },
    target: false,
  },
  test: {
    globals: true,
    projects: [
      {
        extends: true,
        test: {
          name: "browser",
          environment: "jsdom",
          include: ["tests/**/*.test.ts"],
          exclude: ["tests/ssr.test.ts", "tests/docs.test.ts", "tests/**/*.browser.test.ts"],
          setupFiles: ["../js.foresight/test-env.ts"],
        },
      },
      {
        extends: true,
        test: {
          name: "chromium",
          include: ["tests/**/*.browser.test.ts"],
          globalSetup: ["tests/hydrate.globalSetup.ts"],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: "chromium" }],
          },
        },
      },
      {
        extends: true,
        test: {
          name: "node",
          environment: "node",
          include: ["tests/ssr.test.ts", "tests/docs.test.ts"],
        },
      },
    ],
  },
})
