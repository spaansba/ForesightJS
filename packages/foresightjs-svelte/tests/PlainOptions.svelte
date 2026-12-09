<script lang="ts">
  import { foresight } from "../src/index.js"
  import type { ForesightCallback } from "../src/index.js"

  let { callback, hitSlop = 0 }: { callback: ForesightCallback; hitSlop?: number } = $props()
</script>

<a href="/about" {@attach foresight({ callback, hitSlop })}>About</a>
