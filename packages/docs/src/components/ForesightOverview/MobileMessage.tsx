const MobileMessage = () => {
  return (
    <p>
      Touch devices get viewport and onTouchStart prediction. Mouse trajectory needs a pointer, so
      open this page on a desktop to try the playground. Read more about{" "}
      <a
        className="site-link"
        href="/docs/getting-started/prediction-strategies#touch-device-users"
      >
        touch support
      </a>
      .
    </p>
  )
}

export default MobileMessage
