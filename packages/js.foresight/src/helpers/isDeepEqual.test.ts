import { describe, expect, it } from "vite-plus/test"
import { isDeepEqual } from "./isDeepEqual"

describe("isDeepEqual", () => {
  it("handles primitives, NaN, and -0/+0 via Object.is", () => {
    expect(isDeepEqual(1, 1)).toBe(true)
    expect(isDeepEqual(1, 2)).toBe(false)
    expect(isDeepEqual(NaN, NaN)).toBe(true)
    expect(isDeepEqual(null, null)).toBe(true)
    expect(isDeepEqual(null, undefined)).toBe(false)
    expect(isDeepEqual("a", "a")).toBe(true)
  })

  it("treats any two functions as equal", () => {
    expect(
      isDeepEqual(
        () => 1,
        () => 2
      )
    ).toBe(true)
    expect(isDeepEqual(() => 1, "fn")).toBe(false)
  })

  it("compares plain objects and arrays recursively", () => {
    expect(isDeepEqual({ a: 1, b: [2, { c: 3 }] }, { a: 1, b: [2, { c: 3 }] })).toBe(true)
    expect(isDeepEqual({ a: 1, b: [2, { c: 3 }] }, { a: 1, b: [2, { c: 4 }] })).toBe(false)
    expect(isDeepEqual([1, 2], { 0: 1, 1: 2 })).toBe(false)
  })

  it("compares Date, RegExp, Map, Set, and class instances", () => {
    class Point {
      constructor(public x: number) {}
    }
    class OtherPoint {
      constructor(public x: number) {}
    }

    expect(isDeepEqual(new Date(1000), new Date(1000))).toBe(true)
    expect(isDeepEqual(new Date(1000), new Date(2000))).toBe(false)
    expect(isDeepEqual(new Date(NaN), new Date(NaN))).toBe(true)
    expect(isDeepEqual(new Date(NaN), new Date(0))).toBe(false)
    expect(isDeepEqual(/abc/gi, /abc/gi)).toBe(true)
    expect(isDeepEqual(/abc/g, /abc/i)).toBe(false)
    expect(isDeepEqual(new Map([[1, { a: 2 }]]), new Map([[1, { a: 2 }]]))).toBe(true)
    expect(isDeepEqual(new Map([[1, 2]]), new Map([[1, 3]]))).toBe(false)
    expect(isDeepEqual(new Set([1, 2]), new Set([1, 2]))).toBe(true)
    expect(isDeepEqual(new Set([1, 2]), new Set([1, 3]))).toBe(false)
    expect(isDeepEqual(new Point(1), new Point(1))).toBe(true)
    expect(isDeepEqual(new Point(1), new Point(2))).toBe(false)
    expect(isDeepEqual(new Point(1), new OtherPoint(1))).toBe(false)
    expect(isDeepEqual(new Point(1), { x: 1 })).toBe(false)
  })

  it("rejects mismatched built-in types against plain objects and each other", () => {
    expect(isDeepEqual(new Date(1000), {})).toBe(false)
    expect(isDeepEqual(/abc/, {})).toBe(false)
    expect(isDeepEqual(new Map([[1, 2]]), {})).toBe(false)
    expect(isDeepEqual(new Set([1, 2]), {})).toBe(false)
    expect(isDeepEqual(new Date(1000), /abc/)).toBe(false)
    expect(isDeepEqual(new Map(), new Set())).toBe(false)
  })

  it("handles shared non-circular references (DAGs) accurately", () => {
    const shared = { n: 1 }
    expect(isDeepEqual([shared, shared], [{ n: 1 }, { n: 1 }])).toBe(true)
    expect(isDeepEqual({ a: shared, b: shared }, { a: { n: 1 }, b: { n: 2 } })).toBe(false)
  })

  it("handles circular references without infinite recursion", () => {
    const a: { v: number; self?: unknown } = { v: 1 }
    a.self = a
    const b: { v: number; self?: unknown } = { v: 1 }
    b.self = b
    const c: { v: number; self?: unknown } = { v: 2 }
    c.self = c
    const d: { v: number; self?: unknown } = { v: 1 }
    d.self = { v: 1, self: d }

    expect(isDeepEqual(a, b)).toBe(true)
    expect(isDeepEqual(a, c)).toBe(false)
    expect(isDeepEqual(a, d)).toBe(false)
  })
})
