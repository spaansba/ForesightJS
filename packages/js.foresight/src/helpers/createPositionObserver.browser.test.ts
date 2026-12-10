import { afterEach, beforeEach, describe, expect, it } from "vite-plus/test"
import { page } from "vite-plus/test/browser"
import {
  createPositionObserver,
  type PositionEntry,
  type PositionObserver,
} from "./createPositionObserver"

let observer: PositionObserver
let entries: PositionEntry[]

const latestFor = (element: Element) => entries.filter(entry => entry.target === element).pop()

const createBox = (
  style: Partial<CSSStyleDeclaration> = {},
  parent: HTMLElement = document.body
) => {
  const element = document.createElement("div")
  Object.assign(
    element.style,
    {
      position: "absolute",
      top: "100px",
      left: "100px",
      width: "100px",
      height: "50px",
    },
    style
  )
  parent.append(element)

  return element
}

const observe = (element: Element) => {
  observer.observe(element)

  return expect.poll(() => latestFor(element)).toBeDefined()
}

const expectReported = (element: Element, isIntersecting = true) =>
  expect
    .poll(() => {
      const entry = latestFor(element)

      return (
        entry && { rect: entry.boundingClientRect.toJSON(), isIntersecting: entry.isIntersecting }
      )
    })
    .toEqual({ rect: element.getBoundingClientRect().toJSON(), isIntersecting })

const waitFrames = async (count = 5) => {
  for (let i = 0; i < count; i++) {
    await new Promise(requestAnimationFrame)
  }
}

beforeEach(async () => {
  await page.viewport(800, 600)
  document.body.style.margin = "0"
  document.body.style.height = "3000px"
  entries = []
  observer = createPositionObserver(batch => entries.push(...batch))
})

afterEach(() => {
  observer.disconnect()
  document.body.innerHTML = ""
  window.scrollTo(0, 0)
})

describe("createPositionObserver", () => {
  it("reports the initial rect of a visible element", async () => {
    const box = createBox()
    observer.observe(box)

    await expectReported(box)
  })

  it("reports an element outside the viewport as not intersecting", async () => {
    const box = createBox({ top: "2000px" })
    observer.observe(box)

    await expectReported(box, false)
  })

  it("does not report again while nothing moves", async () => {
    const box = createBox()
    await observe(box)
    await waitFrames(10)

    expect(entries).toHaveLength(1)
  })

  it("reports a 2px window scroll in both directions", async () => {
    const box = createBox({ top: "300px" })
    await observe(box)

    window.scrollTo(0, 2)
    await expectReported(box)

    window.scrollTo(0, 0)
    await expectReported(box)
  })

  it("reports a larger window scroll", async () => {
    const box = createBox({ top: "300px" })
    await observe(box)

    window.scrollTo(0, 250)
    await expectReported(box)
  })

  it("reports layout shifts without scrolling", async () => {
    const box = createBox()
    await observe(box)

    box.style.top = "140px"
    await expectReported(box)

    box.style.left = "60px"
    await expectReported(box)
  })

  it("reports transforms", async () => {
    const box = createBox()
    await observe(box)

    box.style.transform = "translate(30px, -20px)"
    await expectReported(box)
  })

  it("reports size changes", async () => {
    const box = createBox()
    await observe(box)

    box.style.width = "180px"
    await expectReported(box)

    box.style.height = "20px"
    await expectReported(box)
  })

  it("reports leaving and re-entering the viewport", async () => {
    const box = createBox({ top: "300px" })
    await observe(box)

    window.scrollTo(0, 1000)
    await expectReported(box, false)

    window.scrollTo(0, 100)
    await expectReported(box)
  })

  it("reports 2px scrolls of an element partially clipped by a scroll container", async () => {
    const container = createBox({
      top: "50px",
      left: "50px",
      width: "300px",
      height: "100px",
      overflow: "auto",
    })
    const content = createBox(
      { position: "relative", top: "0", left: "0", height: "1000px" },
      container
    )
    const box = createBox({ top: "80px", left: "20px" }, content)
    await observe(box)

    container.scrollTop = 2
    await expectReported(box)

    container.scrollTop = 0
    await expectReported(box)

    container.scrollTop = 500
    await expectReported(box, false)
  })

  it("reports position changes caused by a viewport resize", async () => {
    const box = createBox({ left: "auto", right: "0" })
    await observe(box)

    await page.viewport(600, 600)
    await expectReported(box)
  })

  it("stops reporting after unobserve", async () => {
    const box = createBox()
    await observe(box)

    observer.unobserve(box)
    box.style.top = "200px"
    await waitFrames(10)

    expect(entries).toHaveLength(1)
  })

  it("batches simultaneous scroll updates into a single callback", async () => {
    const batches: PositionEntry[][] = []
    const batchObserver = createPositionObserver(batch => batches.push(batch))
    const boxes = Array.from({ length: 15 }, (_, i) =>
      createBox({ top: `${50 + i * 30}px`, left: "50px", width: "80px", height: "20px" })
    )
    for (const box of boxes) {
      batchObserver.observe(box)
    }

    await expect.poll(() => new Set(batches.flat().map(e => e.target)).size).toBe(boxes.length)

    batches.length = 0
    window.scrollTo(0, 40)

    await expect.poll(() => new Set(batches.flat().map(e => e.target)).size).toBe(boxes.length)

    expect(batches).toHaveLength(1)
    batchObserver.disconnect()
  })

  it("does not leak a zombie observer when unobserve is called inside callback", async () => {
    const received: PositionEntry[] = []
    let unobserveOnNext = false
    const selfObserver = createPositionObserver(batch => {
      received.push(...batch)
      if (unobserveOnNext) {
        selfObserver.unobserve(box)
      }
    })

    const box = createBox()
    selfObserver.observe(box)
    await expect.poll(() => received).toHaveLength(1)

    unobserveOnNext = true
    box.style.top = "160px"
    await expect.poll(() => received).toHaveLength(2)

    box.style.top = "220px"
    box.style.left = "200px"
    await waitFrames(10)

    expect(received).toHaveLength(2)
    selfObserver.disconnect()
  })

  it("does not leak observers when disconnect is called inside callback", async () => {
    const received: PositionEntry[] = []
    let disconnectOnNext = false
    const selfObserver = createPositionObserver(batch => {
      received.push(...batch)
      if (disconnectOnNext) {
        selfObserver.disconnect()
      }
    })

    const box = createBox()
    selfObserver.observe(box)
    await expect.poll(() => received).toHaveLength(1)

    disconnectOnNext = true
    box.style.top = "160px"
    await expect.poll(() => received).toHaveLength(2)

    box.style.top = "240px"
    await waitFrames(10)

    expect(received).toHaveLength(2)
  })

  it("reports 1px scrolls", async () => {
    const box = createBox({ top: "300px" })
    await observe(box)

    window.scrollTo(0, 1)
    await expectReported(box)

    window.scrollTo(0, 0)
    await expectReported(box)
  })

  it("reports layout shifts and transforms immediately after a scroll", async () => {
    const box = createBox({ top: "300px" })
    await observe(box)

    window.scrollTo(0, 50)
    await expectReported(box)

    box.style.top = "380px"
    await expectReported(box)

    box.style.transform = "translate(25px, -15px)"
    await expectReported(box)
  })

  it("reports scrolling of an element taller than its scroll container", async () => {
    const container = createBox({
      top: "50px",
      left: "50px",
      width: "300px",
      height: "100px",
      overflow: "auto",
    })
    const content = createBox(
      { position: "relative", top: "0", left: "0", height: "1000px" },
      container
    )
    const box = createBox({ top: "10px", left: "20px", height: "300px" }, content)
    await observe(box)

    container.scrollTop = 40
    await expectReported(box)

    container.scrollTop = 80
    await expectReported(box)
  })

  it("reports consecutive layout shifts of an element clipped by an overflow container", async () => {
    const container = createBox({
      top: "50px",
      left: "50px",
      width: "300px",
      height: "100px",
      overflow: "hidden",
    })
    const box = createBox({ top: "80px", left: "20px", width: "100px", height: "50px" }, container)
    await observe(box)

    box.style.top = "78px"
    await expectReported(box)

    box.style.top = "76px"
    await expectReported(box)

    box.style.top = "80px"
    await expectReported(box)

    box.style.left = "22px"
    await expectReported(box)

    // Move so it also becomes clipped on the left edge
    box.style.left = "-30px"
    await expectReported(box)

    box.style.left = "-32px"
    await expectReported(box)
  })

  it("reports 2px moves on subpixel-positioned elements", async () => {
    const box = createBox({ top: "100.4px", left: "100.7px" })
    await observe(box)

    box.style.top = "98.4px"
    await expectReported(box)

    box.style.top = "100.4px"
    await expectReported(box)

    box.style.left = "98.7px"
    await expectReported(box)

    box.style.left = "100.7px"
    await expectReported(box)
  })

  it("reports moves for tiny (1x1) elements", async () => {
    const box = createBox({ width: "1px", height: "1px" })
    await observe(box)

    box.style.top = "105px"
    await expectReported(box)

    box.style.left = "110px"
    await expectReported(box)
  })

  it("reports not intersecting when viewport resize pushes an element off-screen", async () => {
    const box = createBox({ left: "650px", top: "100px", width: "100px", height: "50px" })
    await observe(box)

    await page.viewport(600, 600)
    await expectReported(box, false)

    await page.viewport(800, 600)
    await expectReported(box, true)
  })

  it("reports display:none transitions", async () => {
    const box = createBox()
    await observe(box)

    box.style.display = "none"
    await expectReported(box, false)

    box.style.display = "block"
    await expectReported(box, true)
  })

  it("recovers when an element collapses to 0 height and reopens (accordion)", async () => {
    const container = createBox({
      top: "50px",
      left: "50px",
      width: "300px",
      height: "80px",
      overflow: "hidden",
    })
    // Partially clipped so ratio stays < 1 when reopening
    const box = createBox({ top: "50px", left: "20px", width: "100px", height: "50px" }, container)
    await observe(box)

    box.style.height = "0px"
    await expectReported(box, false)

    // Viewport resize while collapsed must not lose track of the element either
    await page.viewport(700, 600)

    box.style.height = "50px"
    await expectReported(box, true)

    box.style.left = "40px"
    await expectReported(box, true)
  })

  it("tracks an element that starts collapsed at 0 height and later expands", async () => {
    const box = createBox({ height: "0px" })
    observer.observe(box)
    await expectReported(box, false)

    box.style.height = "50px"
    await expectReported(box, true)

    box.style.top = "160px"
    await expectReported(box, true)
  })

  it("handles CSS scaled elements without spurious idle notifications", async () => {
    const box = createBox({ transform: "scale(2)" })
    await observe(box)
    await waitFrames(10)

    expect(entries).toHaveLength(1)

    box.style.width = "140px"
    await expectReported(box)
  })

  it("keeps tracking elements outside an unrelated scroll container", async () => {
    const unrelated = createBox({
      top: "50px",
      left: "400px",
      width: "200px",
      height: "100px",
      overflow: "auto",
    })
    createBox({ position: "relative", top: "0", left: "0", height: "500px" }, unrelated)

    const box = createBox({ top: "100px", left: "50px" })
    await observe(box)

    unrelated.scrollTop = 100
    box.style.top = "140px"
    await expectReported(box)
  })

  it("resumes reporting when re-observed after unobserve", async () => {
    const box = createBox()
    await observe(box)

    observer.unobserve(box)
    box.style.top = "180px"
    await waitFrames(5)

    observer.observe(box)
    await expectReported(box)

    box.style.top = "220px"
    await expectReported(box)
  })

  it("keeps reporting during scroll after all probed elements were unobserved", async () => {
    const first = createBox()
    await observe(first)

    document.dispatchEvent(new Event("scroll"))
    observer.unobserve(first)

    const second = createBox({ top: "300px" })
    await observe(second)
    const before = entries.length

    for (let i = 1; i <= 10; i++) {
      window.scrollTo(0, i * 2)
      await new Promise(requestAnimationFrame)
    }

    expect(entries.length).toBeGreaterThan(before)
  })

  it("stays accurate across rapid multi-frame scrolling", async () => {
    const boxes = Array.from({ length: 30 }, (_, i) =>
      createBox({ top: `${50 + i * 60}px`, left: "50px", width: "100px", height: "40px" })
    )
    for (const box of boxes) {
      observer.observe(box)
    }
    await expect.poll(() => new Set(entries.map(e => e.target)).size).toBe(boxes.length)

    for (let i = 1; i <= 15; i++) {
      window.scrollTo(0, i * 40)
      await new Promise(requestAnimationFrame)
    }

    for (const box of boxes) {
      const rect = box.getBoundingClientRect()
      const expectedVisible = rect.bottom > 0 && rect.top < window.innerHeight
      if (expectedVisible) {
        await expectReported(box, true)
      } else {
        await expect.poll(() => latestFor(box)?.isIntersecting).toBe(false)
      }
    }

    // Scroll back up and verify previously off-screen elements re-enter accurately
    window.scrollTo(0, 0)
    for (const box of boxes) {
      const rect = box.getBoundingClientRect()
      const expectedVisible = rect.bottom > 0 && rect.top < window.innerHeight
      if (expectedVisible) {
        await expectReported(box, true)
      } else {
        await expect.poll(() => latestFor(box)?.isIntersecting).toBe(false)
      }
    }
  })
})
