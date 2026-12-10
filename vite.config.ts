import { defineConfig } from "vite-plus"

export default defineConfig({
  run: {
    cache: {
      scripts: true,
    },
  },
  test: {
    projects: [
      "packages/js.foresight",
      "packages/js.foresight-devtools",
      "packages/foresightjs-react",
      "packages/foresightjs-vue",
      "packages/foresightjs-astro",
      "packages/foresightjs-angular",
      "packages/foresightjs-svelte",
      "packages/foresightjs-solid",
      "packages/foresightjs-lit",
    ],
  },
  lint: {
    plugins: ["oxc", "typescript", "unicorn"],
    categories: {
      correctness: "warn",
    },
    env: {
      builtin: true,
      browser: true,
      node: true,
    },
    ignorePatterns: [
      "**/dist/**",
      "**/build/**",
      "**/node_modules/**",
      "**/.vite/**",
      "**/scripts/**",
      "**/.docusaurus/**",
      "**/.astro/**",
      "**/.next/**",
      "**/next-env.d.ts",
    ],
    rules: {
      "func-style": ["error", "expression"],
      eqeqeq: "error",
      curly: "error",
      "no-array-constructor": "error",
      "no-var": "error",
      "prefer-const": "error",
      "typescript/ban-ts-comment": "error",
      "typescript/no-explicit-any": "error",
      "typescript/no-empty-object-type": "error",
      "typescript/no-restricted-types": [
        "error",
        {
          types: {
            "Record<string, unknown>": {
              message:
                "Avoid `Record<string, unknown>` (especially as a cast target). Use a concrete type, generic key constraint, or `unknown` with narrowing instead.",
            },
          },
        },
      ],
      "vite-plus/prefer-vite-plus-imports": "error",
    },
    overrides: [
      {
        files: ["**/*.d.ts", "packages/js.foresight/type-tests/default.ts"],
        rules: {
          "typescript/no-restricted-types": "off",
        },
      },
      {
        files: ["packages/js.foresight/src/types/types.ts"],
        rules: {
          "typescript/no-empty-object-type": [
            "error",
            {
              allowWithName: "^ForesightRegister$",
            },
          ],
        },
      },
      {
        files: [
          "packages/foresightjs-react/**/*.{ts,tsx}",
          "packages/devpage-framework/src/react/**/*.{ts,tsx}",
          "packages/devpage-nextjs/**/*.{ts,tsx}",
        ],
        plugins: ["react"],
        rules: {
          "react/rules-of-hooks": "error",
          "react/exhaustive-deps": "error",
        },
      },
      {
        files: ["packages/js.foresight-devtools/**/*.{js,ts}"],
        jsPlugins: ["eslint-plugin-wc", "eslint-plugin-lit"],
        rules: {
          "typescript/unbound-method": "off",
          "wc/no-constructor-attributes": "error",
          "wc/no-invalid-element-name": "error",
          "wc/no-self-class": "error",
          "lit/attribute-value-entities": "error",
          "lit/binding-positions": "error",
          "lit/no-duplicate-template-bindings": "error",
          "lit/no-invalid-html": "error",
          "lit/no-legacy-template-syntax": "error",
          "lit/no-property-change-update": "error",
        },
      },
      {
        files: ["packages/devpage-framework/**/*.vue", "packages/foresightjs-vue/**/*.vue"],
        plugins: ["vue"],
        rules: {
          "vue/define-emits-declaration": ["error", "type-based"],
          "vue/define-props-declaration": ["error", "type-based"],
          "vue/define-props-destructuring": "error",
          "vue/no-required-prop-with-default": "error",
        },
      },
    ],
    options: {
      typeAware: true,
      typeCheck: true,
    },
    jsPlugins: [
      {
        name: "vite-plus",
        specifier: "vite-plus/oxlint-plugin",
      },
    ],
  },
  fmt: {
    semi: false,
    trailingComma: "es5",
    singleQuote: false,
    printWidth: 100,
    tabWidth: 2,
    useTabs: false,
    bracketSpacing: true,
    arrowParens: "avoid",
    endOfLine: "lf",
    sortPackageJson: false,
    ignorePatterns: [
      "node_modules",
      "dist",
      ".next",
      ".docusaurus",
      "packages/docs/build",
      "pnpm-lock.yaml",
    ],
  },
})
