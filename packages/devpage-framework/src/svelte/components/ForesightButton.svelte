<script lang="ts">
  import type { HTMLButtonAttributes } from "svelte/elements"

  let { children, ...rest }: HTMLButtonAttributes = $props()
</script>

<button type="button" {...rest}>{@render children?.()}</button>
