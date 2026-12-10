/** @jsxImportSource @solidjs/web */
import { For } from "solid-js"
import type { Row } from "../shared/demo"

const Rows = (props: { rows: Row[] }) => (
  <dl class="rows">
    <For each={props.rows} keyed={row => row.label}>
      {row => (
        <div>
          <dt>{row().label}</dt>
          <dd class={{ on: row().on }}>{row().value}</dd>
        </div>
      )}
    </For>
  </dl>
)

export default Rows
