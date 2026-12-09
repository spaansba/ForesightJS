import { describe, expect, it } from "vite-plus/test"
import { deriveElementName } from "./deriveElementName"

const el = (html: string) => {
  const template = document.createElement("template")
  template.innerHTML = html
  return template.content.firstElementChild!
}

describe("deriveElementName", () => {
  it.each([
    [`<a href="/pricing">  Pricing\n </a>`, `a "Pricing"`],
    [`<button aria-label="Close" id="x">×</button>`, `button "Close"`],
    [`<button id="checkout"></button>`, "button#checkout"],
    [`<a href="/shoe"><img alt="Shoe"></a>`, `a[href="/shoe"]`],
    [`<div></div>`, "unnamed"],
    [`<a>${"a".repeat(40)}</a>`, `a "${"a".repeat(30)}"`],
  ])("%s -> %s", (html, expected) => {
    expect(deriveElementName(el(html))).toBe(expected)
  })
})
