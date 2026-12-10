import { expect, it } from "vite-plus/test"
import { ForesightManager } from "js.foresight"
import { ForesightController } from "../src/index"

it("constructs controllers without browser globals or initializing the manager", () => {
  expect(typeof window).toBe("undefined")
  const controller = new ForesightController(
    {
      addController: () => {},
      removeController: () => {},
      requestUpdate: () => {},
      updateComplete: Promise.resolve(true),
    },
    { callback: () => {} }
  )
  expect(controller.state.isRegistered).toBe(false)
  expect(ForesightManager.isInitiated).toBe(false)
})
