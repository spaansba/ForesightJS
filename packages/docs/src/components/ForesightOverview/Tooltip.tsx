import { useState, type ReactNode } from "react"
import styles from "./styles.module.css"

const Tooltip = ({ children, content }: { children: ReactNode; content: string }) => {
  const [isVisible, setIsVisible] = useState(false)

  return (
    <div
      className={styles.tooltipAnchor}
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      {children}
      {isVisible && <div className={styles.tooltip}>{content}</div>}
    </div>
  )
}

export default Tooltip
