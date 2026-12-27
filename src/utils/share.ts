const getBaseUrl = () => {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "")
  }
  if (typeof window !== "undefined") return window.location.origin
  return ""
}

export const getShareUrl = (path: string) => {
  const cleanPath = path.startsWith("/") ? path : `/${path}`
  return `${getBaseUrl()}${cleanPath}`
}