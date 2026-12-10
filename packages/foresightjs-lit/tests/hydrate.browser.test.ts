import "@lit-labs/ssr-client/lit-element-hydrate-support.js"
import { expect, inject, it } from "vite-plus/test"
import { ForesightManager } from "js.foresight"

it("hydrates server markup in place and registers the existing elements", async () => {
  document.body.setHTMLUnsafe(inject("ssrMarkup"))
  const host = document.querySelector("hydrate-host")!
  const [about, faq] = host.shadowRoot!.querySelectorAll("a")
  expect(about.textContent).toBe("idle")

  const { HydrateHost } = await import("./fixtures/hydrate-host")
  expect(host).toBeInstanceOf(HydrateHost)
  await (host as InstanceType<typeof HydrateHost>).updateComplete
  await new Promise(resolve => setTimeout(resolve, 0))

  const [hydratedAbout, hydratedFaq] = host.shadowRoot!.querySelectorAll("a")
  expect(hydratedAbout).toBe(about)
  expect(hydratedFaq).toBe(faq)

  const registered = ForesightManager.instance.registeredElements
  expect(registered.get(about)).toMatchObject({
    name: "about",
    lifecycle: "attached",
    isActive: true,
  })
  expect(registered.get(faq)).toMatchObject({ name: "faq", lifecycle: "attached", isActive: true })
  expect((host as InstanceType<typeof HydrateHost>).about.state.isRegistered).toBe(true)
})
