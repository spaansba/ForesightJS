import type { CSSProperties } from "react"
import useDebugMode from "../../hooks/useDebugMode"
import Tooltip from "./Tooltip"

const DebugButton = () => {
  const { toggleDebugMode, debugMode } = useDebugMode()

  return (
    <Tooltip
      content={
        debugMode
          ? "Hide the devtools to see what users experience"
          : "Show the devtools overlays and control panel"
      }
    >
      <button
        type="button"
        className="site-btn site-btn--secondary site-btn--small"
        onClick={toggleDebugMode}
        aria-pressed={debugMode}
      >
        <span
          className="site-marker"
          style={
            debugMode
              ? ({
                  "--marker": "var(--site-text)",
                  "--marker-fill": "var(--site-text)",
                } as CSSProperties)
              : undefined
          }
        />
        Devtools {debugMode ? "on" : "off"}
      </button>
    </Tooltip>
  )
}

export default DebugButton
