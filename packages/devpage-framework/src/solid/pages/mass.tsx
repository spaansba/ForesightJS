/** @jsxImportSource @solidjs/web */
import { createSignal, For, Repeat } from "solid-js"
import { foresight } from "@foresightjs/solid"
import { clampCount } from "../../shared/demo"

const MassPage = () => {
  const [resetKey, setResetKey] = createSignal(0)
  const [hitCount, setHitCount] = createSignal(0)
  const [count, setCount] = createSignal(1000)

  const onHit = () => setHitCount(hits => hits + 1)

  const resetTest = () => {
    setResetKey(key => key + 1)
    setHitCount(0)
  }

  return (
    <main class="page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Mass performance test</h1>
          <p class="page-intro">
            {count().toLocaleString()} registered elements. Hover to trigger callbacks.
          </p>
        </div>
        <div class="flex items-center gap-4 text-xs">
          <span class="font-mono">{hitCount()} hits</span>
          <label class="flex items-center gap-2">
            Count
            <input
              type="number"
              min="1"
              max="10000"
              class="input"
              value={count()}
              onInput={event => setCount(clampCount(Number(event.currentTarget.value)))}
            />
          </label>
          <button type="button" class="btn" onClick={resetTest}>
            Reset test
          </button>
        </div>
      </div>
      <For each={[resetKey()]}>
        {() => (
          <div class="flex flex-wrap gap-1">
            <Repeat count={count()}>
              {i => (
                <button
                  type="button"
                  class="flex items-center justify-center size-10 text-xs font-medium border bg-white text-gray-700 border-gray-300 data-[status=succeeded]:bg-emerald-500 data-[status=succeeded]:text-white data-[status=succeeded]:border-emerald-600"
                  ref={foresight({ hitSlop: 0, callback: onHit })}
                >
                  {i}
                </button>
              )}
            </Repeat>
          </div>
        )}
      </For>
    </main>
  )
}

export default MassPage
