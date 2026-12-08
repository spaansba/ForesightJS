<script lang="ts">
  import type { Row } from "../shared/demo"

  let { rows }: { rows: Row[] } = $props()
</script>

<dl class="rows">
  {#each rows as row (row.label)}
    <div>
      <dt>{row.label}</dt>
      <dd class={{ on: row.on }}>{row.value}</dd>
    </div>
  {/each}
</dl>
