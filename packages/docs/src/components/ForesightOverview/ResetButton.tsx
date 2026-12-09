import Tooltip from "./Tooltip"

const ResetButton = ({ onReset }: { onReset: () => void }) => {
  return (
    <Tooltip content="Reset both apps">
      <button
        type="button"
        className="site-btn site-btn--secondary site-btn--small"
        onClick={onReset}
      >
        Reset
      </button>
    </Tooltip>
  )
}

export default ResetButton
