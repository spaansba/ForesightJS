import { expect, it } from "vite-plus/test"
import { renderToString } from "@solidjs/web"
import { ForesightManager } from "js.foresight"
import { foresight, useForesight, useForesightEvent } from "../src"

const SSR = () => {
  const about = useForesight({ callback: () => {} })
  useForesightEvent("elementRegistered", () => {})

  return (
    <>
      <a href="/about" ref={about.ref()}>
        {String(about.state().isRegistered)}
      </a>
      <a href="/contact" ref={foresight({ callback: () => {} })} />
    </>
  )
}

it("renders refs and reactive state without browser globals or initializing the manager", () => {
  expect(typeof window).toBe("undefined")
  expect(ForesightManager.isInitiated).toBe(false)
  const html = renderToString(() => <SSR />)
  expect(html).toContain('href="/about"')
  expect(html).toContain("false")
  expect(ForesightManager.isInitiated).toBe(false)
})
