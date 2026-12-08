export const isDeepEqual = (
  a: unknown,
  b: unknown,
  visited = new WeakMap<object, object>()
): boolean => {
  if (Object.is(a, b) || (typeof a === "function" && typeof b === "function")) {
    return true
  }

  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) {
    return false
  }

  if (a instanceof Date && b instanceof Date) {
    return a.getTime() === b.getTime()
  }

  if (a instanceof RegExp && b instanceof RegExp) {
    return a.source === b.source && a.flags === b.flags
  }

  if (visited.has(a)) {
    return visited.get(a) === b
  }

  visited.set(a, b)

  if (a instanceof Map && b instanceof Map) {
    if (a.size !== b.size) {
      return false
    }
    for (const [key, value] of a) {
      if (!b.has(key) || !isDeepEqual(value, b.get(key), visited)) {
        return false
      }
    }
    return true
  }

  if (a instanceof Set && b instanceof Set) {
    if (a.size !== b.size) {
      return false
    }
    for (const value of a) {
      if (!b.has(value)) {
        return false
      }
    }
    return true
  }

  if (Array.isArray(a) !== Array.isArray(b)) {
    return false
  }

  const entries = Object.entries(a)
  const other = new Map(Object.entries(b))

  return (
    entries.length === other.size &&
    entries.every(([key, value]) => other.has(key) && isDeepEqual(value, other.get(key), visited))
  )
}
