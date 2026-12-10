import styles from "../../styles.module.css"
import TestingGround from "../TestingGround/TestingGround"
import CardGrid from "../CardGrid/CardGrid"

const Playground = () => {
  return (
    <>
      <div className={styles.compare}>
        <div>
          <h3 className="site-group-head">Without prefetching</h3>
          <TestingGround prefetch={false} />
        </div>
        <div>
          <h3 className="site-group-head">With ForesightJS</h3>
          <TestingGround prefetch />
        </div>
      </div>

      <h3 className="site-group-head">Testing ground</h3>
      <CardGrid />
      <p className={styles.tip}>
        Tip: works with <kbd className="site-kbd">Tab</kbd> too
      </p>
    </>
  )
}

export default Playground
