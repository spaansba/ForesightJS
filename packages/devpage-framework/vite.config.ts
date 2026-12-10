import { defineConfig, lazyPlugins } from "vite-plus"
import angular from "@analogjs/vite-plugin-angular"
import react from "@vitejs/plugin-react"
import vue from "@vitejs/plugin-vue"
import { svelte } from "@sveltejs/vite-plugin-svelte"
import solid from "@solidjs/vite-plugin"
import tailwindcss from "@tailwindcss/vite"
import path from "path"

// One Vite app running SIX frameworks. plugin-solid handles .tsx under
// src/solid, plugin-react handles every other .tsx/.jsx, plugin-vue handles
// .vue, plugin-svelte handles .svelte, and the Analog plugin
// Angular-compiles only the .ts files that contain Angular decorators (it uses
// oxc to detect them, so the React/Vue/Svelte/Lit/shared .ts files pass straight
// through untouched). Lit needs no plugin, so the Lit demo avoids decorators.
const solidFiles = /\/src\/solid\//

// https://vite.dev/config/
export default defineConfig({
  plugins: lazyPlugins(() => [
    angular(),
    react({ exclude: [/\/node_modules\//, solidFiles] }),
    solid({ include: "src/solid/**" }),
    vue(),
    svelte(),
    tailwindcss(),
  ]),
  optimizeDeps: {
    exclude: [
      "js.foresight",
      "js.foresight-devtools",
      "@foresightjs/react",
      "@foresightjs/vue",
      "@foresightjs/svelte",
      "@foresightjs/angular",
      "@foresightjs/solid",
      "@foresightjs/lit",
    ],
  },
  resolve: {
    alias: {
      // foresight source packages (same wiring the standalone devpages use)
      "js.foresight": path.resolve(__dirname, "../js.foresight/src/index.ts"),
      "js.foresight-devtools": path.resolve(__dirname, "../js.foresight-devtools/src/index.ts"),
      "@foresightjs/react": path.resolve(__dirname, "../foresightjs-react/src/index.ts"),
      "@foresightjs/vue": path.resolve(__dirname, "../foresightjs-vue/src/index.ts"),
      "@foresightjs/svelte": path.resolve(__dirname, "../foresightjs-svelte/src/index.ts"),
      "@foresightjs/angular": path.resolve(__dirname, "../foresightjs-angular/src/index.ts"),
      "@foresightjs/solid": path.resolve(__dirname, "../foresightjs-solid/src/index.ts"),
      "@foresightjs/lit": path.resolve(__dirname, "../foresightjs-lit/src/index.ts"),
    },
  },
})
