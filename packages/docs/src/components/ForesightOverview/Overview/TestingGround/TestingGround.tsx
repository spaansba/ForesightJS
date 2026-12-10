import { Foresight } from "@foresightjs/react"
import { Timer } from "lucide-react"
import { useRef, useState } from "react"
import styles from "./testingground.module.css"

const pages = [
  { name: "Dashboard", description: "Overview of this week's activity" },
  { name: "Projects", description: "Everything your team is working on" },
  { name: "Analytics", description: "Traffic and conversion over time" },
  { name: "Team", description: "Members, roles and invites" },
  { name: "Billing", description: "Plan, invoices and payment method" },
  { name: "Settings", description: "Workspace preferences" },
]

export const FETCH_MS = 200
const STALE_MS = 30_000
const INSTANT_MS = 10

type Page = (typeof pages)[number]

const fetchPage = () => new Promise<void>(resolve => setTimeout(resolve, FETCH_MS))

type Opened = { page: Page; loading: true } | { page: Page; loading: false; ms: number }

const TestingGround = ({ prefetch }: { prefetch: boolean }) => {
  const cache = useRef(new Map<string, { request: Promise<void>; at: number }>())
  const latestClick = useRef(0)
  const [opened, setOpened] = useState<Opened | null>(null)

  const load = (page: Page) => {
    const entry = cache.current.get(page.name)
    if (entry && Date.now() - entry.at < STALE_MS) {
      return entry.request
    }
    const request = fetchPage()
    cache.current.set(page.name, { request, at: Date.now() })

    return request
  }

  const open = async (page: Page) => {
    const click = ++latestClick.current
    const start = performance.now()
    setOpened({ page, loading: true })
    await (prefetch ? load(page) : fetchPage())
    const ms = Math.round(performance.now() - start)
    if (click === latestClick.current) {
      setOpened({ page, loading: false, ms })
    }
  }

  return (
    <div className={styles.frame}>
      <nav className={styles.nav}>
        {pages.map(page => {
          const current = opened?.page === page ? "page" : undefined

          return prefetch ? (
            <Foresight
              key={page.name}
              as="button"
              type="button"
              foresightName={page.name}
              callback={() => load(page)}
              reactivateAfter={STALE_MS}
              className={styles.link}
              aria-current={current}
              onClick={() => open(page)}
            >
              {({ status }) => (
                <>
                  <span className="site-marker" data-state={status} />
                  {page.name}
                </>
              )}
            </Foresight>
          ) : (
            <button
              key={page.name}
              type="button"
              className={styles.link}
              aria-current={current}
              onClick={() => open(page)}
            >
              <span className="site-marker" />
              {page.name}
            </button>
          )
        })}
      </nav>

      <div className={styles.content}>
        {!opened && <p className={styles.empty}>Pick a page from the menu</p>}
        {opened && (
          <div className={styles.page} data-loading={opened.loading || undefined}>
            <p className={styles.meta}>
              <Timer size={13} />
              <span>
                {opened.loading ? "loading" : opened.ms < INSTANT_MS ? "instant" : `${opened.ms}ms`}
              </span>
            </p>
            <h4 className={styles.title}>
              <span>{opened.page.name}</span>
            </h4>
            <p className={styles.description}>
              <span>{opened.page.description}</span>
            </p>
            {opened.loading && (
              <div className={styles.skeleton}>
                <span />
                <span />
                <span />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default TestingGround
