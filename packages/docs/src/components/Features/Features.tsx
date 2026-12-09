import type { CSSProperties } from "react"
import Link from "@docusaurus/Link"
import styles from "./features.module.css"

const devices = [
  {
    title: "Keyboard and mouse",
    techniques: [
      {
        name: "Mouse trajectory",
        href: "/docs/Behind_the_Scenes#mouse-prediction",
        color: "var(--site-mouse)",
        description:
          "Reads cursor movement to predict which link the user is heading toward and prefetches before they arrive.",
      },
      {
        name: "Keyboard navigation",
        href: "/docs/Behind_the_Scenes#keyboard-prediction",
        color: "var(--site-tab)",
        description: "Prefetches once the user is N tab stops away from a registered element.",
      },
      {
        name: "Scroll",
        href: "/docs/Behind_the_Scenes#scroll-prediction",
        color: "var(--site-scroll)",
        description:
          "Predicts which elements will be reached from the scroll direction and prefetches them on the way.",
      },
    ],
  },
  {
    title: "Touch devices",
    techniques: [
      {
        name: "Viewport enter",
        href: "/docs/Behind_the_Scenes#touch-device-users",
        color: "var(--site-text)",
        description: "Prefetches when a registered element scrolls into the viewport.",
      },
      {
        name: "onTouchStart",
        href: "/docs/Behind_the_Scenes#touch-device-users",
        color: "var(--site-text)",
        description: "Starts prefetching on the first touch, before the tap completes.",
      },
    ],
  },
]

export const Features = () => {
  return (
    <section className="site-section">
      <div className={`site-container ${styles.grid}`}>
        {devices.map(device => (
          <div key={device.title}>
            <h2 className="site-group-head">{device.title}</h2>
            <ul className={styles.list}>
              {device.techniques.map(technique => (
                <li key={technique.name}>
                  <h3 className={styles.name}>
                    <span
                      className="site-marker"
                      style={{ "--marker": technique.color } as CSSProperties}
                    />
                    <Link to={technique.href} className={styles.link}>
                      {technique.name}
                    </Link>
                  </h3>
                  <p className={styles.description}>{technique.description}</p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
