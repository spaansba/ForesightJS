import { useSyncExternalStore } from "react"
import { useForesight } from "@foresightjs/react"
import {
  demoState,
  statsRows,
  viewSections,
  type ButtonSpec,
  type Row,
  type Section,
} from "../shared/demo"
import type { Store } from "../shared/store"

export const useStore = <T,>(store: Store<T>) => useSyncExternalStore(store.subscribe, store.get)

export const Rows = ({ rows }: { rows: Row[] }) => (
  <dl className="rows">
    {rows.map(row => (
      <div key={row.label}>
        <dt>{row.label}</dt>
        <dd className={row.on ? "on" : ""}>{row.value}</dd>
      </div>
    ))}
  </dl>
)

export const DemoButton = ({ button, onClick }: { button: ButtonSpec; onClick?: () => void }) => {
  const { elementRef, ...state } = useForesight<HTMLButtonElement>(button.options)

  return (
    <>
      <button
        ref={elementRef}
        type="button"
        onClick={onClick}
        className={`target ${button.className}`}
      >
        <span className={button.labelClass}>{button.label}</span>
      </button>
      <Rows rows={statsRows(state)} />
    </>
  )
}

export const Sections = ({ sections }: { sections: Section[] }) => {
  const state = useStore(demoState)

  return viewSections(sections, state).map(section => (
    <section key={section.title} className="section">
      <div className="section-header">
        <h3 className="section-title">{section.title}</h3>
        {section.toggle && (
          <button type="button" className="btn" onClick={section.toggle.flip}>
            {section.toggle.label}
          </button>
        )}
      </div>
      <div className="cards">
        {section.cards.map(card => (
          <article key={card.title} className={`card ${card.visible ? "" : "invisible"}`}>
            <h4 className="card-title">{card.title}</h4>
            {card.mounted ? (
              <DemoButton button={card.button} />
            ) : (
              <div className="slot-empty">unmounted</div>
            )}
            {card.description && <p className="card-desc">{card.description}</p>}
            {card.toggle && (
              <button type="button" className="btn" onClick={card.toggle.flip}>
                {card.toggle.label}
              </button>
            )}
          </article>
        ))}
      </div>
    </section>
  ))
}
