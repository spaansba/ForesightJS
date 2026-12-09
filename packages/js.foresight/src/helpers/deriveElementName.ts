const derivedNames = new WeakMap<Element, string>()

const readElementName = (element: Element): string => {
  const label = (element.getAttribute("aria-label") || element.textContent || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 30)

  return label || (element.id && `#${element.id}`) || element.getAttribute("href") || "unnamed"
}

export const deriveElementName = (element: Element): string => {
  let name = derivedNames.get(element)

  if (name === undefined) {
    name = readElementName(element)
    derivedNames.set(element, name)
  }

  return name
}
