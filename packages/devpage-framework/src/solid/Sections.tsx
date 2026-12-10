/** @jsxImportSource @solidjs/web */
import { createMemo, For, Show } from "solid-js"
import { demoState, viewSections, type Section } from "../shared/demo"
import DemoButton from "./DemoButton"
import { fromStore } from "./fromStore"

const Sections = (props: { sections: Section[] }) => {
  const demo = fromStore(demoState)
  const views = createMemo(() => viewSections(props.sections, demo()))

  return (
    <For each={views()} keyed={section => section.title}>
      {section => (
        <section class="section">
          <div class="section-header">
            <h3 class="section-title">{section().title}</h3>
            <Show when={section().toggle}>
              {toggle => (
                <button type="button" class="btn" onClick={() => toggle().flip()}>
                  {toggle().label}
                </button>
              )}
            </Show>
          </div>
          <div class="cards">
            <For each={section().cards} keyed={card => card.title}>
              {card => (
                <article class={["card", { invisible: !card().visible }]}>
                  <h4 class="card-title">{card().title}</h4>
                  <Show when={card().mounted} fallback={<div class="slot-empty">unmounted</div>}>
                    <DemoButton button={card().button} />
                  </Show>
                  <Show when={card().description}>
                    {description => <p class="card-desc">{description()}</p>}
                  </Show>
                  <Show when={card().toggle}>
                    {toggle => (
                      <button type="button" class="btn" onClick={() => toggle().flip()}>
                        {toggle().label}
                      </button>
                    )}
                  </Show>
                </article>
              )}
            </For>
          </div>
        </section>
      )}
    </For>
  )
}

export default Sections
