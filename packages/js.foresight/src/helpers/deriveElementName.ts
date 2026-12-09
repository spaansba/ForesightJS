export const deriveElementName = (element: Element): string => {
  const label = (element.getAttribute("aria-label") || element.textContent || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 30)

  return label || (element.id && `#${element.id}`) || element.getAttribute("href") || "unnamed"
}
