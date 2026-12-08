import { fileURLToPath } from "node:url"
import { defineConfig } from "vite-plus"

export default defineConfig({
  resolve: {
    alias: {
      "js.foresight": fileURLToPath(new URL("../js.foresight/src/index.ts", import.meta.url)),
      "astro:prefetch": fileURLToPath(
        new URL("./src/tests/astro-prefetch.stub.ts", import.meta.url)
      ),
    },
  },
  pack: {
    entry: {
      index: "src/index.ts",
      client: "src/client/index.ts",
    },
    format: ["esm"],
    dts: {
      compilerOptions: {
        composite: false,
        declarationMap: true,
      },
    },
    clean: true,
    minify: true,
    outDir: "dist",
    deps: {
      // `astro:prefetch` is a virtual module that only exists inside an Astro
      // project, the consumer's Vite build resolves it.
      neverBundle: ["js.foresight", "astro", "astro:prefetch"],
    },
    target: false,
  },
  test: {
    environment: "jsdom",
    globals: true,
    include: ["src/**/*.{test,spec}.ts"],
    setupFiles: ["../js.foresight/test-env.ts"],
  },
})
