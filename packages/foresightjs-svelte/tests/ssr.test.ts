import { expect, it, vi } from "vite-plus/test"
import { render } from "svelte/server"
import { ForesightManager } from "js.foresight"
import SSR from "./SSR.svelte"

it("renders attachments and reactive state without browser globals or initializing the manager", () => {
  expect(typeof window).toBe("undefined")
  const instance = vi.spyOn(ForesightManager, "instance", "get")
  const { body } = render(SSR)
  expect(body).toContain('href="/about"')
  expect(body).toContain("false")
  expect(instance).not.toHaveBeenCalled()
})
