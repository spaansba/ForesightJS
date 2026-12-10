/** @jsxImportSource @solidjs/web */
import { useForesight } from "@foresightjs/solid"
import { statsRows, type ButtonSpec } from "../shared/demo"
import Rows from "./Rows"

const DemoButton = (props: { button: ButtonSpec; onClick?: () => void }) => {
  const target = useForesight(() => props.button.options)

  return (
    <>
      <button
        type="button"
        class={["target", props.button.className]}
        onClick={() => props.onClick?.()}
        ref={target.ref()}
      >
        <span class={props.button.labelClass}>{props.button.label}</span>
      </button>
      <Rows rows={statsRows(target.state())} />
    </>
  )
}

export default DemoButton
