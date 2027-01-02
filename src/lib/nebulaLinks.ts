export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://nebula-music-gamma.vercel.app"
export const APK_URL = process.env.NEXT_PUBLIC_ANDROID_APK_URL ?? ""
const ANDROID_PKG = "com.randeepssr.myapp"

export const installUrl = (trackId: string) =>
  `${SITE_URL}/download?track=${encodeURIComponent(trackId)}`

const isAndroid = () =>
  typeof navigator !== "undefined" && /android/i.test(navigator.userAgent)

export const openInApp = (trackId: string) => {
  if (!isAndroid()) {
    window.location.href = installUrl(trackId)
    return
  }

  const fallback = encodeURIComponent(installUrl(trackId))
  window.location.href =
    `intent://track/${trackId}#Intent;scheme=nebula;package=${ANDROID_PKG};` +
    `S.browser_fallback_url=${fallback};end`
}
