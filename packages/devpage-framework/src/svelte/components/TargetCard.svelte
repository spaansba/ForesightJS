<script lang="ts">
  import type { Snippet } from "svelte"
  import type { ForesightResult } from "@foresightjs/svelte"
  import ForesightStats from "./ForesightStats.svelte"

  let {
    title,
    description,
    target,
    color = "bg-blue-500 hover:bg-blue-600",
    label = "Hover to predict",
    children,
  }: {
    title: string
    description?: string
    target: ForesightResult
    color?: string
    label?: string
    children?: Snippet
  } = $props()
</script>

<article class="flex flex-col items-start gap-3 w-56">
  <h4 class="text-sm font-medium">{title}</h4>
  {#if description}
    <p class="text-xs text-gray-500">{description}</p>
  {/if}
  <button
    type="button"
    class={["flex items-center justify-center size-40 text-white text-sm font-medium", color]}
    {@attach target.elementRef}
  >
    {label}
  </button>
  <ForesightStats state={target.state} />
  {@render children?.()}
</article>
