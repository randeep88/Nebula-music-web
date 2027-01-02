"use client"

import { useMemo } from "react"
import { useRouter } from "next/navigation"
import { usePlayStatsStore } from "@/src/store/usePlayStatsStore"
import QuickPlayCard from "./QuickPlayCard"
import { useUniversalPlay } from "../hooks/useUniversalPlay"

const QuickPlayGrid = () => {
  const router = useRouter()
  const stats = usePlayStatsStore((s) => s.stats)
  const getTopShortcuts = usePlayStatsStore((s) => s.getTopShortcuts)
  const { playEntity, getEntityPlaybackState } = useUniversalPlay()

  const shortcuts = useMemo(() => getTopShortcuts(8), [stats, getTopShortcuts])

  const handleNavigate = (item: any) => {
    if (item.type === "song") router.push(`/track/${item.id}`)
    if (item.type === "liked-songs") router.push("/liked-songs")
    else if (item.type === "album") router.push(`/album/${item.id}`)
    else if (item.type === "playlist" || item.type === "my-playlist")
      router.push(`/playlist/${item.id}`)
    else if (item.type === "artist") router.push(`/artist/${item.id}`)
  }

  if (!shortcuts.length) return null

  return (
    <div className="mb-10 px-3 lg:px-10">
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {shortcuts.map((item) => {
          const { isPlayingFromIt } = getEntityPlaybackState(item.type, item.id)

          return (
            <QuickPlayCard
              key={item.key}
              item={item}
              isPlayingFromIt={isPlayingFromIt}
              onPlayPress={() =>
                playEntity({
                  type: item.type,
                  id: item.id,
                  title: item.title,
                  image: item.image,
                  item,
                })
              }
              onPress={() => handleNavigate(item)}
            />
          )
        })}
      </div>
    </div>
  )
}

export default QuickPlayGrid
