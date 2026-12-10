"use client"

import { Foresight, type ForesightAsProps } from "@foresightjs/react"
import Link from "next/link"
import { formatUrl } from "next/dist/shared/lib/router/utils/format-url"
import { useRouter } from "next/navigation"

type ForesightLinkProps = Omit<ForesightAsProps<typeof Link>, "as" | "callback" | "prefetch"> & {
  onPrefetch?: (href: string | undefined) => void
}

export const ForesightLink = ({ onPrefetch, ...props }: ForesightLinkProps) => {
  const router = useRouter()

  return (
    <Foresight
      as={Link}
      prefetch={false}
      callback={state => {
        router.prefetch(typeof props.href === "string" ? props.href : formatUrl(props.href))
        onPrefetch?.(state.meta.href)
      }}
      {...props}
    />
  )
}
