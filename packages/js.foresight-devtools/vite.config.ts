import { defineConfig } from "vite-plus"

export default defineConfig({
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
      neverBundle: ["js.foresight"],
    },
    target: false,
  },
})
