<script lang="ts">
  import { foresight } from "@foresightjs/svelte"
  import { clampCount } from "../../shared/demo"

  let resetKey = $state(0)
  let hitCount = $state(0)
  let count = $state(1000)

  const onHit = () => hitCount++

  const resetTest = () => {
    resetKey++
    hitCount = 0
  }
</script>

<main class="page">
  <div class="page-header">
    <div>
      <h1 class="page-title">Mass performance test</h1>
      <p class="page-intro">
        {count.toLocaleString()} registered elements. Hover to trigger callbacks.
      </p>
    </div>
    <div class="flex items-center gap-4 text-xs">
      <span class="font-mono">{hitCount} hits</span>
      <label class="flex items-center gap-2">
        Count
        <input
          type="number"
          min="1"
          max="10000"
          class="input"
          value={count}
          oninput={event => (count = clampCount(Number(event.currentTarget.value)))}
        />
      </label>
      <button type="button" class="btn" onclick={resetTest}>Reset test</button>
    </div>
  </div>
  {#key resetKey}
    <div class="flex flex-wrap gap-1">
      {#each { length: count }, i (i)}
        <button
          type="button"
          class="flex items-center justify-center size-10 text-xs font-medium border bg-white text-gray-700 border-gray-300 data-[status=succeeded]:bg-emerald-500 data-[status=succeeded]:text-white data-[status=succeeded]:border-emerald-600"
          {@attach foresight({ hitSlop: 0, callback: onHit })}
        >
          {i}
        </button>
      {/each}
    </div>
  {/key}
</main>
