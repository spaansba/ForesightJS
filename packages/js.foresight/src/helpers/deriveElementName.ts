export const deriveElementName = (element: Element): string => {
  const tag = element.tagName.toLowerCase()
  const label = (element.getAttribute("aria-label") || element.textContent || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 30)

  if (label) {
    return `${tag} "${label}"`
  }

  return element.id ? `${tag}#${element.id}` : tag
}
