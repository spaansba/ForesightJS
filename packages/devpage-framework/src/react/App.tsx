import { lazy, Suspense, type ComponentType, type ReactNode } from "react"
import { BrowserRouter, Link, Outlet, Route, Routes } from "react-router-dom"
import { useForesight } from "@foresightjs/react"
import { PAGES, type PageId } from "../shared/pages"

const routeImports: Record<PageId, () => Promise<{ default: ComponentType }>> = {
  home: () => import("./pages/home"),
  elements: () => import("./pages/elements"),
  mass: () => import("./pages/mass"),
  events: () => import("./pages/events"),
  extras: () => import("./pages/extras"),
}

const routes = PAGES.map(page => ({ ...page, Page: lazy(routeImports[page.id]) }))

const NavLink = ({ id, to, children }: { id: PageId; to: string; children: ReactNode }) => {
  const { elementRef } = useForesight<HTMLAnchorElement>({
    callback: routeImports[id],
    name: `nav-${id}`,
  })

  return (
    <Link ref={elementRef} to={to} className="topnav-link">
      {children}
    </Link>
  )
}

const Layout = () => (
  <div className="shell">
    <header className="topnav">
      <div className="topnav-inner">
        <span className="topnav-brand">ForesightJS React</span>
        <nav className="topnav-links">
          {PAGES.map(page => (
            <NavLink key={page.id} id={page.id} to={page.path}>
              {page.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
    <Suspense>
      <Outlet />
    </Suspense>
  </div>
)

const App = () => (
  <BrowserRouter>
    <Routes>
      <Route element={<Layout />}>
        {routes.map(({ id, path, Page }) => (
          <Route key={id} path={path} element={<Page />} />
        ))}
      </Route>
    </Routes>
  </BrowserRouter>
)

export default App
