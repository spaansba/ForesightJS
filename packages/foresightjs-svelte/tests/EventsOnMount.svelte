<script lang="ts">
  import { foresight, useForesight, useForesightEvent } from "../src/index.js"

  let registered = $state(0)
  useForesightEvent("elementRegistered", () => {
    registered += 1
  })
  const result = useForesight({ callback: () => {} })
</script>

<a href="/a" {@attach foresight({ callback: () => {} })}>A</a>
<a href="/b" {@attach result.elementRef}>B</a>
<output>{registered}</output>
