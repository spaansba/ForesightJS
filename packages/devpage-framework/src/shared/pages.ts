export const PAGES = [
  { id: "home", path: "/", label: "Home" },
  { id: "elements", path: "/elements", label: "Elements" },
  { id: "mass", path: "/mass", label: "Mass test" },
  { id: "events", path: "/events", label: "Events" },
  { id: "extras", path: "/extras", label: "Framework specific" },
] as const

export type PageId = (typeof PAGES)[number]["id"]
