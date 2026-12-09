import { useState } from "react"
import DebugButton from "../DebugButton"
import MobileMessage from "../MobileMessage"
import ResetButton from "../ResetButton"
import styles from "./demowrapper.module.css"
import Playground from "./Playground/Playground"
import { FETCH_MS } from "./TestingGround/TestingGround"

const DemoWrapper = () => {
  const [resetKey, setResetKey] = useState(0)

  return (
    <section id="playground" className="site-section">
      <div className="site-container">
        <div className={styles.head}>
          <div className="site-section-head">
            <h2 className="site-heading">Playground</h2>
            <p className="site-lede">
              Two identical apps where every page takes {FETCH_MS}ms to load. Try to still get a
              loading screen.
            </p>
          </div>
          <div className={`${styles.toolbar} ${styles.playground}`}>
            <ResetButton onReset={() => setResetKey(prev => prev + 1)} />
            <DebugButton />
          </div>
        </div>

        <div className={styles.mobileMessage}>
          <MobileMessage />
        </div>

        <div className={styles.playground}>
          <Playground key={resetKey} />
        </div>
      </div>
    </section>
  )
}

export default DemoWrapper
