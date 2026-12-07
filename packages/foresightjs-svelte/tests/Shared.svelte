<script lang="ts">
  import { useForesight } from "../src/index.js"

  let { first = true, second = false }: { first?: boolean; second?: boolean } = $props()
  const result = useForesight({ callback: () => {}, name: "shared" })
</script>

{#if first}<a id="first" href="/first" {@attach result.elementRef}>First</a>{/if}
{#if second}<a id="second" href="/second" {@attach result.elementRef}>Second</a>{/if}
<output>{JSON.stringify(result.state)}</output>
