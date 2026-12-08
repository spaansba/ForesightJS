import { memo, useCallback, useState } from "react"
import { Foresight } from "@foresightjs/react"
import { clampCount } from "../../shared/demo"

const ButtonGrid = memo(function ButtonGrid({
  count,
  onHit,
}: {
  count: number
  onHit: () => void
}) {
  return (
    <div className="flex flex-wrap gap-1">
      {Array.from({ length: count }, (_, i) => (
        <Foresight<HTMLButtonElement> key={i} hitSlop={0} callback={onHit}>
          {({ elementRef, status }) => (
            <button
              ref={elementRef}
              type="button"
              className={`flex items-center justify-center size-10 text-xs font-medium border ${status !== "idle" ? "bg-emerald-500 text-white border-emerald-600" : "bg-white text-gray-700 border-gray-300"}`}
            >
              {i}
            </button>
          )}
        </Foresight>
      ))}
    </div>
  )
})

const Mass = () => {
  const [resetKey, setResetKey] = useState(0)
  const [hitCount, setHitCount] = useState(0)
  const [count, setCount] = useState(1000)
  const onHit = useCallback(() => setHitCount(prev => prev + 1), [])

  return (
    <main className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Mass performance test</h1>
          <p className="page-intro">
            {count.toLocaleString()} registered elements. Hover to trigger callbacks.
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <span className="font-mono">{hitCount} hits</span>
          <label className="flex items-center gap-2">
            Count
            <input
              type="number"
              min="1"
              max="10000"
              className="input"
              value={count}
              onChange={e => setCount(clampCount(Number(e.target.value)))}
            />
          </label>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setResetKey(key => key + 1)
              setHitCount(0)
            }}
          >
            Reset test
          </button>
        </div>
      </div>
      <ButtonGrid key={resetKey} count={count} onHit={onHit} />
    </main>
  )
}

export default Mass
