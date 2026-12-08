import { useEffect, useRef } from "react"
import { Foresight } from "@foresightjs/react"
import { demoState, sleep, statsRows } from "../../shared/demo"
import { Rows, useStore } from "../ui"

const callback = () => sleep(Math.random() * 1000)

const AsButton = ({ reactivateAfter }: { reactivateAfter: number }) => {
  const ref = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (ref.current) {
      ref.current.dataset.refProof = `ref works: ${ref.current.tagName}`
    }
  }, [])

  return (
    <Foresight
      as="button"
      ref={ref}
      type="button"
      foresightName="as-button"
      hitSlop={20}
      reactivateAfter={reactivateAfter}
      callback={callback}
      className="target size-40 bg-sky-200 after:content-[attr(data-ref-proof)] after:w-full after:text-xs"
    >
      {({ hitCount }) => `as-button (hits: ${hitCount})`}
    </Foresight>
  )
}

const Extras = () => {
  const { reactivateAfter } = useStore(demoState)

  return (
    <main className="page">
      <h1 className="page-title">React specific</h1>
      <p className="page-intro">
        The shared pages use <code>useForesight</code>. These cover the{" "}
        <code>&lt;Foresight&gt;</code> component forms.
      </p>
      <div className="cards">
        <article className="card">
          <h4 className="card-title">as=&quot;button&quot;</h4>
          <AsButton reactivateAfter={reactivateAfter} />
          <p className="card-desc">
            Renders the element itself, forwards the consumer ref and mirrors state to data-*.
          </p>
        </article>
        <article className="card">
          <h4 className="card-title">Render prop</h4>
          <Foresight<HTMLButtonElement>
            foresightName="render-prop"
            hitSlop={20}
            reactivateAfter={reactivateAfter}
            callback={callback}
          >
            {({ elementRef, ...state }) => (
              <>
                <button ref={elementRef} type="button" className="target size-40 bg-sky-200">
                  render-prop
                </button>
                <Rows rows={statsRows(state)} />
              </>
            )}
          </Foresight>
          <p className="card-desc">Children function receives elementRef and reactive state.</p>
        </article>
      </div>
    </main>
  )
}

export default Extras
