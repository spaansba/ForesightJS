import Link from "@docusaurus/Link"
import { ForesightManager } from "js.foresight"
import { useEffect, useState } from "react"
import styles from "./hero.module.css"
import { FrameworkInstallTabs } from "./FrameworkInstallTabs"
import { ForesightDevtools } from "js.foresight-devtools"
import { fetchAllTimeNpmDownloads } from "../../hooks/fetchAllTimeNpmDownloads"

export const Hero = () => {
  const [stats, setStats] = useState({
    githubStars: 0,
    npmDownloads: 0,
  })

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [githubResponse, npmDownloads] = await Promise.all([
          fetch("https://api.github.com/repos/spaansba/foresightjs"),
          fetchAllTimeNpmDownloads(),
        ])

        const githubData = await githubResponse.json()

        setStats({
          githubStars: githubData.stargazers_count || 0,
          npmDownloads,
        })
      } catch (error) {
        console.error("Error fetching stats:", error)
      }
    }
    void fetchStats()
  }, [])

  ForesightManager.initialize({
    enableMousePrediction: true,
    trajectoryPredictionTime: 110,
    defaultHitSlop: 0,
    tabOffset: 3,
  })

  ForesightDevtools.initialize({
    show: {
      controlPanel:
        typeof window !== "undefined" &&
        !(window.matchMedia("(pointer: coarse)").matches && navigator.maxTouchPoints > 0),
      nameTags: false,
    },
    isControlPanelDefaultMinimized: true,
    logging: {
      callbackCompleted: true,
      callbackInvoked: true,
      managerSettingsChanged: true,
    },
  })

  useEffect(() => {
    const seenKey = "foresight-docs-devtools-highlighted"
    if (sessionStorage.getItem(seenKey)) {
      return
    }
    const controller = new AbortController()
    ForesightManager.instance.on(
      "callbackInvoked",
      e => {
        if (e.hitType.kind !== "mouse") {
          return
        }
        ForesightDevtools.instance.highlight("predicted where you were heading, see how")
        sessionStorage.setItem(seenKey, "1")
        controller.abort()
      },
      { signal: controller.signal }
    )

    return () => controller.abort()
  }, [])

  const turnOffDebugMode = () => {
    ForesightDevtools.instance.setSettings({
      show: { controlPanel: false },
    })
  }

  return (
    <section className={styles.hero}>
      <div className={`site-container ${styles.grid}`}>
        <div>
          <h1 className={styles.title}>Prefetch what users are about to click</h1>
          <p className={styles.description}>
            ForesightJS predicts user intent from mouse, keyboard and scroll cues, so prefetching
            starts before the click and only for what the user is heading toward.
          </p>

          <div className={styles.actions}>
            <Link
              className="site-btn site-btn--primary"
              to="/docs/getting-started/what-is-foresightjs"
              onClick={turnOffDebugMode}
            >
              Get started
            </Link>

            {stats.githubStars > 0 && (
              <a
                className={styles.stat}
                href="https://github.com/spaansba/ForesightJS"
                target="_blank"
              >
                <span className={styles.statValue}>{stats.githubStars.toLocaleString()}</span>{" "}
                GitHub stars
              </a>
            )}
            {stats.npmDownloads > 0 && (
              <a
                className={styles.stat}
                href="https://www.npmjs.com/package/js.foresight"
                target="_blank"
              >
                <span className={styles.statValue}>{stats.npmDownloads.toLocaleString()}</span>{" "}
                downloads
              </a>
            )}
          </div>
        </div>

        <FrameworkInstallTabs />
      </div>
    </section>
  )
}
