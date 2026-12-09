import "@angular/compiler"
import { vi } from "vite-plus/test"

export * from "../../../js.foresight/test-wrapper-mock"

vi.mock("js.foresight", async importOriginal => {
  const { mockForesight } = await import("../../../js.foresight/test-wrapper-mock")
  return mockForesight(await importOriginal())
})
