import { fileURLToPath } from "node:url"
import { defineConfig } from "vite-plus"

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
