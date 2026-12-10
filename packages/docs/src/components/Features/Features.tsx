import Link from "@docusaurus/Link"
import styles from "./features.module.css"

const devices = [
  {
    title: "Keyboard and mouse",
    techniques: [
      {
        name: "Mouse trajectory",
        href: "/docs/getting-started/prediction-strategies#mouse-prediction",
        kind: "mouse",
        description:
          "Reads cursor movement to predict which link the user is heading toward and prefetches before they arrive.",
      },
      {
        name: "Keyboard navigation",
        href: "/docs/getting-started/prediction-strategies#keyboard-prediction",
        kind: "tab",
        description: "Prefetches once the user is N tab stops away from a registered element.",
      },
      {
        name: "Scroll",
        href: "/docs/getting-started/prediction-strategies#scroll-prediction",
        kind: "scroll",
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
        href: "/docs/getting-started/prediction-strategies#touch-device-users",
        kind: "touch",
        description: "Prefetches when a registered element scrolls into the viewport.",
      },
      {
        name: "onTouchStart",
        href: "/docs/getting-started/prediction-strategies#touch-device-users",
        kind: "touch",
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
                <li key={technique.name} className={styles.item}>
                  <span className="site-marker" data-kind={technique.kind} />
                  <h3 className={styles.name}>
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
