import { fileURLToPath } from "node:url"
import { defineConfig } from "vite-plus"

const suites = [
  {
    name: "unit",
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
    exclude: ["src/**/*.integration.test.*"],
    setupFiles: ["src/tests/setup.ts"],
  },
  {
    name: "integration",
    include: ["src/**/*.integration.test.*"],
    setupFiles: ["../js.foresight/test-env.ts"],
  },
]

const preactCompat = [
  {
    find: /^@testing-library\/react$/,
    replacement: "@testing-library/react/dist/@testing-library/react.esm.js",
  },
  { find: /^react-dom\/test-utils$/, replacement: "preact/test-utils" },
  { find: /^react-dom\/client$/, replacement: "preact/compat/client" },
  { find: /^react\/jsx-(dev-)?runtime$/, replacement: "preact/jsx-runtime" },
  { find: /^react(-dom)?$/, replacement: "preact/compat" },
]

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
    banner: {
      js: '"use client";',
    },
    inputOptions: {
      onLog(level, log, defaultHandler) {
        if (log.code === "MODULE_LEVEL_DIRECTIVE") {
          return
        }

        defaultHandler(level, log)
      },
    },
    deps: {
      neverBundle: ["js.foresight"],
    },
    target: false,
  },
  test: {
    environment: "jsdom",
    globals: true,
    projects: suites.flatMap(suite => [
      { extends: true, test: suite },
      {
        extends: true,
        resolve: { alias: preactCompat },
        test: { ...suite, name: `${suite.name}-preact` },
      },
    ]),
  },
})
