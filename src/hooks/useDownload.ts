import { useEffect, useRef } from "react"
import { getDownloadUrl } from "@/src/utils/songToTrack"
import { webAudioCache } from "@/src/utils/webAudioCache"
import { useDownloadStore } from "../store/useDownloadStore"
import { useToast } from "panelui-web"
import { downloadAsZip } from "../utils/zipDownload"
import { useDownloadQuality } from "./useDownloadQuality"

type ProgressAction = { children: string; onClick: () => void }
type FinalType = "success" | "warning" | "destructive"

const keyOf = (songId: string, quality: string) => `${songId}|${quality}`

export const useDownload = () => {
  const toast = useToast()

  const hasHydrated = useDownloadStore((s) => s.hasHydrated)
  const downloads = useDownloadStore((s) => s.downloads)
  const downloading = useDownloadStore((s) => s.downloading)
  const addDownload = useDownloadStore((s) => s.addDownload)
  const removeEntry = useDownloadStore((s) => s.removeDownload)
  const setDownloading = useDownloadStore((s) => s.setDownloading)

  const controllerRef = useRef<AbortController | null>(null)

  const isDownloaded = (songId?: string, quality?: string) => {
    if (!songId) return false
    const q = quality ?? useDownloadQuality.getState().quality
    return !!downloads[keyOf(songId, q)]
  }

  const isDownloading = (songId?: string) => {
    if (!songId) return false
    return !!downloading[songId]
  }

  const progressToast = (
    title: string,
    description?: string,
    action?: ProgressAction
  ) => {
    const id = toast.add({
      title,
      description,
      type: "info",
      timeout: 0,
      ...(action ? { actionProps: action } : {}),
    })

    return {
      update: (nextTitle: string, nextDescription?: string) => {
        toast.update?.(id, { title: nextTitle, description: nextDescription })
      },
      finish: (finalTitle: string, type: FinalType) => {
        toast.close?.(id)
        toast.add({ title: finalTitle, type, timeout: 3000 })
      },
    }
  }

  const cancelCollection = () => {
    controllerRef.current?.abort()
  }

  const downloadSong = async (
    song: any,
    saveToDevice = true,
    silent = false,
    externalSignal?: AbortSignal,
    quality: string = useDownloadQuality.getState().quality
  ) => {
    if (!song?.id || isDownloading(song.id)) return
    if (externalSignal?.aborted) return

    const songId = String(song.id)
    const name = song.name || songId
    const key = keyOf(songId, quality)

    const controller = new AbortController()
    const signal = controller.signal
    if (externalSignal) {
      externalSignal.addEventListener("abort", () => controller.abort(), {
        once: true,
      })
    }

    const progress = silent
      ? null
      : progressToast(`Downloading ${name}`, undefined, {
          children: "Cancel",
          onClick: () => controller.abort(),
        })

    setDownloading(songId, true)
    try {
      if (!isDownloaded(songId, quality)) {
        const url = getDownloadUrl(song)
        if (!url) {
          progress?.finish("No Download link found", "warning")
          return
        }

        await webAudioCache.saveFromUrl(songId, url, signal, quality)

        addDownload(key, {
          uri: key,
          song: {
            ...song,
            id: songId,
            downloadedQuality: quality,
          },
        })
      }

      if (signal.aborted) throw new DOMException("Aborted", "AbortError")

      if (saveToDevice) {
        await webAudioCache.triggerBrowserFileSave(songId, name, quality)
      }

      progress?.finish(`${name} downloaded`, "success")
    } catch (err: any) {
      if (err?.name === "AbortError" || signal.aborted) {
        progress?.finish(`${name} cancelled`, "warning")
        return
      }
      console.error("Download failed:", err?.message)
      progress?.finish("Download failed", "destructive")
    } finally {
      setDownloading(songId, false)
    }
  }

  const downloadCollection = async (name: string, songs: any[]) => {
    const seen = new Set<string>()
    const valid = songs.filter((s) => {
      const id = String(s?.id ?? "")
      if (!id || seen.has(id)) return false
      seen.add(id)
      return true
    })
    const total = valid.length
    if (!total) return

    const quality = useDownloadQuality.getState().quality

    const controller = new AbortController()
    controllerRef.current = controller
    const signal = controller.signal

    const progress = progressToast(
      `Downloading ${name}`,
      `0 / ${total} songs`,
      { children: "Cancel", onClick: cancelCollection }
    )

    let done = 0
    try {
      for (const song of valid) {
        if (signal.aborted) break
        if (!isDownloaded(String(song.id), quality)) {
          await downloadSong(song, false, true, signal, quality)
        }
        done += 1
        progress.update(`Downloading ${name}`, `${done} / ${total} songs`)
      }

      if (signal.aborted) {
        progress.finish(`${name} cancelled`, "warning")
        return
      }

      progress.update("Creating ZIP", `${total} songs`)

      await downloadAsZip(
        name,
        valid,
        (id) => webAudioCache.getBlob(id, quality),
        (zipDone, zipTotal) => {
          progress.update("Creating ZIP", `${zipDone} / ${zipTotal} songs`)
        }
      )

      progress.finish(`${name} downloaded`, "success")
    } catch (err: any) {
      console.error("Collection download failed:", err?.message)
      progress.finish(`${name} failed`, "destructive")
    } finally {
      controllerRef.current = null
    }
  }

  useEffect(() => {
    if (!hasHydrated) return

    Object.entries(downloads).forEach(async ([key, entry]) => {
      const songId = String(entry?.song?.id ?? "")
      const quality = entry?.song?.downloadedQuality
      if (!songId || !quality) {
        removeEntry(key)
        return
      }
      const exists = await webAudioCache.exists(songId, quality)
      if (!exists) removeEntry(key)
    })
  }, [hasHydrated])

  return {
    downloadSong,
    isDownloaded,
    isDownloading,
    downloadCollection,
    cancelCollection,
  }
}