"use client"

import MediaCard from "./MediaCard"
import { Button, ScrollArea } from "panelui-web"
import { Shuffle } from "lucide-react"
import { useMemo } from "react"
import { usePlayer } from "@/src/hooks/usePlayer"
import { useLibrary } from "@/src/hooks/useLibrary"
import { useHorizontalScroll } from "@/src/hooks/useHorizontalScroll"
import { useUniversalPlay } from "@/src/hooks/useUniversalPlay"
import HorizontalScrollArea from "./HorizontalScroll"

const seededRandom = (seed: number) => {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const getDailySeed = () => {
  const d = new Date()
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate()
}

const dailyShuffle = (list: any[]) => {
  const arr = [...list]
  const random = seededRandom(getDailySeed())
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

const DailyMixList = () => {
  const { isSongPlaying } = usePlayer()
  const { libraryItems, isLoading } = useLibrary()
  const { playEntity, shuffleEntity } = useUniversalPlay()

  const dailyMix = useMemo(() => {
    const songs = (libraryItems || [])
      .filter((entry: any) => entry.type === "song" && entry.success)
      .map((entry: any) => entry.data?.[0])
      .filter(Boolean)
    return dailyShuffle(songs).slice(0, 15)
  }, [libraryItems])

  const handlePress = (item: any) => {
    playEntity({
      type: "song",
      id: item?.id,
      title: item?.name ?? item?.title,
      item,
      tracks: dailyMix,
    })
  }

  const handleShuffle = () => {
    shuffleEntity({
      type: "playlist",
      id: "daily-mix",
      title: "Daily Mix",
      tracks: dailyMix,
      recordStat: false,
    })
  }

  if (isLoading || dailyMix.length === 0) return null

  return (
    <div>
      <div className="mb-1 flex w-full items-center justify-between px-0 lg:px-5">
        <div>
          <h2 className="px-3 text-xs font-normal text-white/60 lg:px-5">
            Fresh from your library, every day.
          </h2>
          <h1 className="px-3 lg:text-2xl text-xl font-bold tracking-tight text-white lg:px-5">
            Daily Mix
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="ghost"
            className="rounded-full hover:bg-transparent!"
            onClick={handleShuffle}
          >
            <Shuffle size={13} color="white" />
            Shuffle play
          </Button>
        </div>
      </div>

      <div className="group/scroll w-full">
        <HorizontalScrollArea
          fade={true}
          showButtons={true}
          contentClassName="flex w-max lg:px-7 px-0 pb-2"
        >
          {dailyMix.map((item: any, index: number) => (
            <div
              key={item.id ?? index}
              className="w-32 shrink-0 sm:w-40 md:w-48 lg:w-50"
            >
              <MediaCard
                item={item}
                type="song"
                width="100%"
                isPlaying={isSongPlaying(item)}
                onPress={() => handlePress(item)}
              />
            </div>
          ))}
        </HorizontalScrollArea>
      </div>
    </div>
  )
}

export default DailyMixList
