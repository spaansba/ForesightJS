import Link from "@docusaurus/Link"
import { Check, ChevronRight, Copy } from "lucide-react"
import { useState } from "react"
import { Highlight, themes } from "prism-react-renderer"
import styles from "./frameworkinstall.module.css"

const frameworks = [
  {
    name: "js",
    docsLink: "/docs/getting-started/quick-start",
    docsLabel: "JavaScript docs",
    command: "pnpm add js.foresight",
    language: "javascript",
    code: `import { ForesightManager } from 'js.foresight'

ForesightManager.instance.register({
  element: document.querySelector('#checkout'),
  callback: prefetch,
})`,
  },
  {
    name: "react",
    docsLink: "/docs/react/quick-start",
    docsLabel: "React docs",
    command: "pnpm add @foresightjs/react js.foresight",
    language: "jsx",
    code: `import { Foresight } from '@foresightjs/react'

<Foresight as="a" href="/checkout" callback={prefetch}>
  Checkout
</Foresight>`,
  },
  {
    name: "vue",
    docsLink: "/docs/vue/quick-start",
    docsLabel: "Vue docs",
    command: "pnpm add @foresightjs/vue js.foresight",
    language: "markup",
    code: `<script setup>
import { Foresight } from '@foresightjs/vue'
</script>

<template>
  <Foresight as="a" href="/checkout" :callback="prefetch">
    Checkout
  </Foresight>
</template>`,
  },
  {
    name: "svelte",
    docsLink: "/docs/svelte/quick-start",
    docsLabel: "Svelte docs",
    command: "pnpm add @foresightjs/svelte js.foresight",
    language: "markup",
    code: `<script>
import { foresight } from '@foresightjs/svelte'
</script>

<a href="/checkout" {@attach foresight({ callback: prefetch })}>
  Checkout
</a>`,
  },
  {
    name: "solid",
    docsLink: "/docs/solid/quick-start",
    docsLabel: "Solid docs",
    command: "pnpm add @foresightjs/solid js.foresight",
    language: "jsx",
    code: `import { foresight } from '@foresightjs/solid'

<a href="/checkout" ref={foresight({ callback: prefetch })}>
  Checkout
</a>`,
  },
  {
    name: "lit",
    docsLink: "/docs/lit/quick-start",
    docsLabel: "Lit docs",
    command: "pnpm add @foresightjs/lit js.foresight",
    language: "javascript",
    code: `import { html } from 'lit'
import { foresight } from '@foresightjs/lit'

html\`<a href="/checkout" \${foresight({ callback: prefetch })}>
  Checkout
</a>\``,
  },
  {
    name: "angular",
    docsLink: "/docs/angular/quick-start",
    docsLabel: "Angular docs",
    command: "pnpm add @foresightjs/angular js.foresight",
    language: "typescript",
    code: `import { ForesightDirective } from '@foresightjs/angular'

@Component({
  imports: [ForesightDirective],
  template: \`
    <a href="/checkout" [fsForesight]="prefetch">Checkout</a>
  \`,
})`,
  },
  {
    name: "astro",
    docsLink: "/docs/astro/quick-start",
    docsLabel: "Astro docs",
    command: "pnpm add @foresightjs/astro js.foresight",
    language: "jsx",
    code: `---
import { ForesightLink } from '@foresightjs/astro/components'
---

<ForesightLink href="/checkout">Checkout</ForesightLink>`,
  },
]

export const FrameworkInstallTabs = () => {
  const [active, setActive] = useState(frameworks[0])
  const [copied, setCopied] = useState(false)

  const select = (framework: (typeof frameworks)[number]) => {
    setActive(framework)
    setCopied(false)
  }

  const copy = async () => {
    await navigator.clipboard.writeText(active.command)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className={styles.panel}>
      <div className={styles.bar}>
        <div className={styles.tabs} role="tablist">
          {frameworks.map(framework => (
            <button
              key={framework.name}
              type="button"
              role="tab"
              aria-selected={framework === active}
              className={styles.tab}
              onClick={() => select(framework)}
            >
              {framework.name}
            </button>
          ))}
        </div>
      </div>
      <div className={styles.body}>
        <code className={styles.command}>
          <span className={styles.prompt}>$</span>
          {active.command}
        </code>
        <button
          type="button"
          className={styles.copy}
          onClick={copy}
          title={copied ? "Copied" : "Copy"}
        >
          {copied ? <Check size={13} /> : <Copy size={13} />}
        </button>
      </div>
      <div className={styles.snippets}>
        {frameworks.map(framework => (
          <Highlight
            key={framework.name}
            theme={themes.vsDark}
            code={framework.code}
            language={framework.language}
          >
            {({ tokens, getLineProps, getTokenProps }) => (
              <pre className={styles.code} data-active={framework === active || undefined}>
                {tokens.map((line, i) => (
                  <div key={i} {...getLineProps({ line })}>
                    {line.map((token, key) => (
                      <span key={key} {...getTokenProps({ token })} />
                    ))}
                  </div>
                ))}
              </pre>
            )}
          </Highlight>
        ))}
      </div>
      <div className={styles.footer}>
        <Link to={active.docsLink} className={styles.docsLink}>
          {active.docsLabel}
          <ChevronRight size={13} />
        </Link>
      </div>
    </div>
  )
}
