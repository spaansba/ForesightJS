import { fileURLToPath } from "node:url"
import { defineConfig, lazyPlugins } from "vite-plus"
import type { PackUserConfig } from "vite-plus/pack"
import vue from "@vitejs/plugin-vue"
import Vue from "unplugin-vue/rolldown"

export default defineConfig({
  plugins: lazyPlugins(() => [vue()]),
  resolve: {
    alias: {
      "js.foresight": fileURLToPath(new URL("../js.foresight/src/index.ts", import.meta.url)),
    },
  },
  pack: {
    entry: ["src/index.ts"],
    format: ["esm"],
    plugins: [Vue()] as unknown as PackUserConfig["plugins"],
    dts: {
      // Emit `.d.ts` for `.vue` single-file components via vue-tsc.
      vue: true,
      compilerOptions: {
        composite: false,
        declarationMap: true,
      },
    },
    clean: true,
    minify: true,
    outDir: "dist",
    deps: {
      neverBundle: ["js.foresight", "vue"],
    },
    target: false,
  },
  test: {
    environment: "jsdom",
    globals: true,
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          include: ["src/**/*.{test,spec}.{ts,tsx}"],
          exclude: ["src/**/*.integration.test.*"],
          setupFiles: ["src/tests/setup.ts"],
        },
      },
      {
        extends: true,
        test: {
          name: "integration",
          include: ["src/**/*.integration.test.*"],
          setupFiles: ["../js.foresight/test-env.ts"],
        },
      },
    ],
  },
})
