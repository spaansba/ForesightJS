export const isDeepEqual = (a: unknown, b: unknown, visited?: WeakMap<object, object>): boolean => {
  if (Object.is(a, b) || (typeof a === "function" && typeof b === "function")) {
    return true
  }

  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) {
    return false
  }

  if (Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) {
    return false
  }

  if (a instanceof Date) {
    return Object.is(a.getTime(), (b as Date).getTime())
  }

  if (a instanceof RegExp) {
    return a.source === (b as RegExp).source && a.flags === (b as RegExp).flags
  }

  const seen = visited ?? new WeakMap<object, object>()

  if (seen.has(a)) {
    return seen.get(a) === b
  }

  seen.set(a, b)

  try {
    if (a instanceof Map) {
      const other = b as Map<unknown, unknown>

      if (a.size !== other.size) {
        return false
      }

      for (const [key, value] of a) {
        if (!other.has(key) || !isDeepEqual(value, other.get(key), seen)) {
          return false
        }
      }

      return true
    }

    if (a instanceof Set) {
      const other = b as Set<unknown>

      if (a.size !== other.size) {
        return false
      }

      for (const value of a) {
        if (!other.has(value)) {
          return false
        }
      }

      return true
    }

    if (Array.isArray(a)) {
      const other = b as unknown[]

      return a.length === other.length && a.every((value, i) => isDeepEqual(value, other[i], seen))
    }

    const keys = Object.keys(a)

    if (keys.length !== Object.keys(b).length) {
      return false
    }

    return keys.every(
      key => Object.hasOwn(b, key) && isDeepEqual(Reflect.get(a, key), Reflect.get(b, key), seen)
    )
  } finally {
    seen.delete(a)
  }
}
