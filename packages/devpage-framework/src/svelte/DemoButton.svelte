<script lang="ts">
  import { useForesight } from "@foresightjs/svelte"
  import { statsRows, type ButtonSpec } from "../shared/demo"
  import Rows from "./Rows.svelte"

  let { button, onclick }: { button: ButtonSpec; onclick?: () => void } = $props()

  const target = useForesight(() => button.options)
</script>

<button type="button" class={["target", button.className]} {onclick} {@attach target.attach}>
  <span class={button.labelClass}>{button.label}</span>
</button>
<Rows rows={statsRows(target.state)} />
