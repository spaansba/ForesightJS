<script lang="ts">
  import { foresight, useForesight, useForesightEvent } from "../src/index.js"
  import type { ElementRegisteredEvent, ForesightCallback, ForesightOptions } from "../src/index.js"

  let {
    callback,
    options = {},
    mode = "hook",
    onRegistered = () => {},
  }: {
    callback: ForesightCallback
    options?: Partial<ForesightOptions>
    mode?: "hook" | "attachment"
    onRegistered?: (event: ElementRegisteredEvent) => void
  } = $props()

  const result = useForesight(() => ({ callback, ...options }))
  let visible = $state(true)
  let key = $state(0)
  useForesightEvent("elementRegistered", event => onRegistered(event))
</script>

<button onclick={() => (visible = !visible)}>toggle</button>
<button onclick={() => (key += 1)}>replace</button>
<button onclick={() => result.reactivate()}>reactivate</button>
{#if visible}
  {#key key}
    <a
      href="/about"
      {@attach mode === "hook" ? result.attach : foresight(() => ({ callback, ...options }))}
    >
      About
    </a>
  {/key}
{/if}
<output>{JSON.stringify(result.state)}</output>
