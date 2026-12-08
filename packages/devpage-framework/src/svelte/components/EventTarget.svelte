<script lang="ts">
  import type { Snippet } from "svelte"
  import type { ForesightResult } from "@foresightjs/svelte"

  let {
    label,
    color,
    target,
    children,
  }: { label: string; color: string; target: ForesightResult; children?: Snippet } = $props()
</script>

<div class="flex flex-col items-center gap-2 w-56">
  <button
    type="button"
    class={[
      "w-28 h-28 flex items-center justify-center text-xs font-medium text-gray-800 border border-gray-300 cursor-default select-none",
      color,
    ]}
    {@attach target.attach}
  >
    {label}
  </button>
  <div class="font-mono text-[10px] text-gray-500 text-center space-y-0.5">
    <div>hits: {target.state.hitCount} | {target.state.status ?? "idle"}</div>
    {@render children?.()}
    <div>
      {target.state.isCallbackRunning
        ? "running..."
        : target.state.isPredicted
          ? "predicted"
          : "waiting"}
    </div>
  </div>
</div>
