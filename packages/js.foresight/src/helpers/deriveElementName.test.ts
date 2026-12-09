import { describe, expect, it } from "vite-plus/test"
import { deriveElementName } from "./deriveElementName"

const el = (html: string) => {
  const template = document.createElement("template")
  template.innerHTML = html
  return template.content.firstElementChild!
}

describe("deriveElementName", () => {
  it.each([
    [`<a href="/pricing">  Pricing\n </a>`, "Pricing"],
    [`<button aria-label="Close" id="x">×</button>`, "Close"],
    [`<button id="checkout"></button>`, "#checkout"],
    [`<a href="/shoe"><img alt="Shoe"></a>`, "/shoe"],
    [`<div></div>`, "unnamed"],
    [`<a>${"a".repeat(40)}</a>`, "a".repeat(30)],
  ])("%s -> %s", (html, expected) => {
    expect(deriveElementName(el(html))).toBe(expected)
  })
})
