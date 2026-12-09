import { Foresight } from "@foresightjs/react"
import styles from "./cardgrid.module.css"

const cards = Array.from({ length: 36 }, (_, i) => `card-${i + 1}`)

const CardGrid = () => {
  return (
    <div className={styles.grid}>
      {cards.map(id => (
        <Foresight
          key={id}
          as="button"
          type="button"
          foresightName={id}
          callback={() => new Promise(resolve => setTimeout(resolve, 100 + Math.random() * 200))}
          reactivateAfter={5000}
          className={styles.card}
        >
          {({ status, durationMs }) => (
            <>
              <span className="site-marker" data-state={status} />
              {status === "succeeded" ? `${Math.round(durationMs ?? 0)}ms` : status}
            </>
          )}
        </Foresight>
      ))}
    </div>
  )
}

export default CardGrid
