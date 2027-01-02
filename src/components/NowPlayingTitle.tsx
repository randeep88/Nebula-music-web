"use client"

import { useEffect } from "react"
import { usePlayerStore } from "@/src/store/usePlayerStore"
import { usePageTitleStore } from "./usePageTitle"

const APP_NAME = "Nebula"

export const NowPlayingTitle = () => {
  const playing = usePlayerStore((s) => s.playing)
  const song = usePlayerStore((s) => s.queue[s.activeIndex])
  const pageTitle = usePageTitleStore((s) => s.pageTitle)

  useEffect(() => {
    const songName = song?.title

    document.title =
      playing && songName
        ? `${songName} • ${APP_NAME}`
        : `${pageTitle}`
  }, [playing, song, pageTitle])

  return null
}
