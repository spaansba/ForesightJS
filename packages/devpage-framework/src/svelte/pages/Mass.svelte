<script lang="ts">
  import MassButton from "../components/MassButton.svelte"

  let resetKey = $state(0)
  let hitCount = $state(0)
  let buttonCount = $state(1000)

  const resetTest = () => {
    resetKey += 1
    hitCount = 0
  }

  const setCount = (value: number) => {
    buttonCount = Math.max(1, Math.min(10000, value || 1))
  }
</script>

<div class="max-w-6xl mx-auto px-6 py-8">
  <div class="mb-6 flex items-center justify-between">
    <div>
      <h1 class="text-xl font-semibold mb-1">Mass performance test</h1>
      <p class="text-sm text-gray-600">
        {buttonCount.toLocaleString()} registered elements. Hover to trigger callbacks.
      </p>
    </div>
    <div class="flex items-center gap-4 text-sm">
      <span class="text-xs text-gray-700 font-mono">{hitCount} hits</span>
      <label class="flex items-center gap-2 text-xs text-gray-700">
        Count
        <input
          type="number"
          value={buttonCount}
          min="1"
          max="10000"
          class="w-20 px-2 py-1 text-xs border border-gray-400 focus:outline-none"
          oninput={event => setCount(event.currentTarget.valueAsNumber)}
        />
      </label>
      <button
        type="button"
        class="px-2 py-1 text-xs border border-gray-400 text-gray-800 hover:bg-gray-100"
        onclick={resetTest}
      >
        Reset test
      </button>
    </div>
  </div>

  {#key resetKey}
    <div class="flex flex-wrap gap-1">
      {#each { length: buttonCount }, index (index)}
        <MassButton {index} onHit={() => (hitCount += 1)} />
      {/each}
    </div>
  {/key}
</div>
