"use client"

import { useState } from "react"
import { getImageUrl } from "@/src/utils/imageUtils"

type Props = Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src"> & {
  uri?: unknown
  name?: string
  fallback?: string
}

const DEFAULT_FALLBACK = "/assets/images/fallback.png"

export const SafeImage = ({
  uri,
  name = "image",
  fallback = DEFAULT_FALLBACK,
  className = "",
  onError,
  ...rest
}: Props) => {
  const url = getImageUrl(uri)
  const [failedUrl, setFailedUrl] = useState<string | null>(null)

  if (!url || failedUrl === url) {
    return (
      <img
        {...rest}
        src={fallback}
        alt={name}
        className={`brightness-50 grayscale ${className}`.trim()}
      />
    )
  }

  return (
    <img
      {...rest}
      src={url}
      alt={name}
      className={className}
      onError={(e) => {
        setFailedUrl(url)
        onError?.(e)
      }}
    />
  )
}
