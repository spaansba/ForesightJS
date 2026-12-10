import { useState, type ReactNode } from "react"
import styles from "./styles.module.css"

const Tooltip = ({ children, content }: { children: ReactNode; content: string }) => {
  const [isVisible, setIsVisible] = useState(false)
  const show = () => setIsVisible(true)
  const hide = () => setIsVisible(false)

  return (
    <div
      className={styles.tooltipAnchor}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
    >
      {children}
      {isVisible && (
        <div role="tooltip" className={styles.tooltip}>
          {content}
        </div>
      )}
    </div>
  )
}

export default Tooltip
