import { useForesight, type ForesightRegisterOptionsWithoutElement } from "@foresightjs/react"
import { Link, type LinkProps } from "react-router-dom"

interface ForesightLinkProps
  extends Omit<LinkProps, "prefetch">, Omit<ForesightRegisterOptionsWithoutElement, "callback"> {
  children: React.ReactNode
  className?: string
  onPrefetch?: (to: string) => void
}

export const ForesightLink = ({
  children,
  className,
  onPrefetch,
  hitSlop,
  name,
  meta,
  reactivateAfter,
  ...linkProps
}: ForesightLinkProps) => {
  const toString =
    typeof linkProps.to === "string"
      ? linkProps.to
      : `${linkProps.to.pathname ?? ""}${linkProps.to.search ?? ""}${linkProps.to.hash ?? ""}`

  const { elementRef } = useForesight<HTMLAnchorElement>({
    callback: () => onPrefetch?.(toString),
    hitSlop,
    name,
    meta,
    reactivateAfter,
  })

  return (
    <Link {...linkProps} ref={elementRef} className={className ?? ""}>
      {children}
    </Link>
  )
}
