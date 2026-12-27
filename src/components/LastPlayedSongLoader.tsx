"use client"

import { useEffect, useRef } from "react"
import useLastPlayedSong from "@/src/hooks/useLastPlayedSong"
import { usePlayerStore } from "@/src/store/usePlayerStore"

const LastPlayedSongLoader = () => {
  const { lastPlayedSong, loadingLastPlayed } = useLastPlayedSong()

  const startQueue = usePlayerStore((s) => s.startQueue)
  const queue = usePlayerStore((s) => s.queue)

  const restoredSongId = useRef<string | null>(null)

  useEffect(() => {
    if (loadingLastPlayed || !lastPlayedSong?.id) return

    const songId = String(lastPlayedSong.id)

    if (restoredSongId.current === songId) return

    if (queue.length > 0) return

    restoredSongId.current = songId

    startQueue([lastPlayedSong], lastPlayedSong, false, false)
  }, [lastPlayedSong, loadingLastPlayed, queue.length, startQueue])

  return null
}

export default LastPlayedSongLoader