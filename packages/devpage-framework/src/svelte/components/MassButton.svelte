<script lang="ts">
  import { useForesight } from "@foresightjs/svelte"

  let { index, onHit }: { index: number; onHit: () => void } = $props()

  const target = useForesight({ hitSlop: 0, callback: () => onHit() })
</script>

<button
  type="button"
  class={[
    "flex justify-center items-center size-10 text-xs font-medium border",
    target.state.isPredicted
      ? "bg-emerald-500 text-white border-emerald-600"
      : "bg-white text-gray-700 border-gray-300",
  ]}
  {@attach target.elementRef}
>
  {index}
</button>
