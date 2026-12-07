<script lang="ts">
  import { foresight, useForesight, useForesightEvent } from "../src/index.js"

  const result = useForesight({ callback: () => {} })
  useForesightEvent("elementRegistered", () => {})
</script>

<a href="/about" {@attach result.elementRef}>{String(result.state.isRegistered)}</a>
<button {@attach foresight({ callback: () => {} })}>Plain</button>
