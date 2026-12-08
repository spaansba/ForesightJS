import { defineConfig } from "vite-plus"

export default defineConfig({
  pack: {
    entry: ["src/index.ts"],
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
    target: false,
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./test-env.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html"],
      exclude: [
        "node_modules/**",
        "dist/**",
        "development_page/**",
        "docs/**",
        "*.config.*",
        "**/*.test.*",
        "**/*.spec.*",
      ],
      include: ["src/**/*.ts"],
      thresholds: {
        global: {
          branches: 80,
          functions: 80,
          lines: 80,
          statements: 80,
        },
      },
    },
    include: ["src/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}"],
    exclude: ["node_modules", "dist", "development_page", "docs"],
  },
})
