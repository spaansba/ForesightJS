import { fileURLToPath } from "node:url"
import { defineConfig, lazyPlugins } from "vite-plus"
import solid from "@solidjs/vite-plugin"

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
      neverBundle: ["js.foresight", "solid-js"],
    },
    target: false,
  },
  test: {
    globals: true,
    projects: [
      {
        extends: true,
        plugins: lazyPlugins(() => [solid()]),
        resolve: { conditions: ["browser", "development"] },
        test: {
          name: "browser",
          environment: "jsdom",
          include: ["tests/**/*.test.tsx"],
          exclude: ["tests/ssr.test.tsx"],
          setupFiles: ["../js.foresight/test-env.ts"],
        },
      },
      {
        extends: true,
        plugins: lazyPlugins(() => [solid()]),
        test: {
          name: "ssr",
          environment: "node",
          include: ["tests/ssr.test.tsx"],
        },
      },
    ],
  },
})
