import { useDownloadQuality } from "../hooks/useDownloadQuality"

const CACHE_NAME = "nebula-offline-audio-v1"

const currentQuality = () => useDownloadQuality.getState().quality

const getCacheKey = (songId: string, quality: string) =>
  `/offline-audio/${songId}-${quality}.m4a`

export const webAudioCache = {
  async getBlob(
    id: string,
    quality: string = currentQuality()
  ): Promise<Blob | null> {
    if (typeof window === "undefined" || !("caches" in window)) return null
    const cache = await caches.open(CACHE_NAME)
    const match = await cache.match(getCacheKey(id, quality))
    if (!match) return null
    const blob = await match.blob()
    return blob.size > 0 ? blob : null
  },

  async saveFromUrl(
    songId: string,
    url: string,
    signal?: AbortSignal,
    quality: string = currentQuality()
  ): Promise<string> {
    const res = await fetch(url, { signal })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)

    const blob = await res.blob()
    const cache = await caches.open(CACHE_NAME)
    const cacheKey = getCacheKey(songId, quality)

    await cache.put(
      cacheKey,
      new Response(blob, {
        headers: {
          "Content-Type": blob.type || "audio/mp4",
          "Content-Length": String(blob.size),
        },
      })
    )

    return cacheKey
  },

  async exists(
    songId: string,
    quality: string = currentQuality()
  ): Promise<boolean> {
    if (typeof window === "undefined" || !("caches" in window)) return false
    const cache = await caches.open(CACHE_NAME)
    const match = await cache.match(getCacheKey(songId, quality))
    return !!match
  },

  async remove(
    songId: string,
    quality: string = currentQuality()
  ): Promise<void> {
    if (typeof window === "undefined" || !("caches" in window)) return
    const cache = await caches.open(CACHE_NAME)
    await cache.delete(getCacheKey(songId, quality))
  },

  async triggerBrowserFileSave(
    songId: string,
    fileName: string,
    quality: string = currentQuality()
  ): Promise<void> {
    const blob = await this.getBlob(songId, quality)
    if (!blob) throw new Error("Audio not found in cache")

    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${fileName}.mp3`
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  },
}
