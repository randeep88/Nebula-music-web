"use client"

import { useEffect } from "react"
import { ScrollArea } from "panelui-web"
import MediaCard from "./MediaCard"
import { usePlayer } from "@/src/hooks/usePlayer"
import useSuggestedSongs from "@/src/hooks/useSuggestedSongs"
import { useRecentStore } from "@/src/store/useRecentStore"
import { useHorizontalScroll } from "@/src/hooks/useHorizontalScroll"
import { useUniversalPlay } from "@/src/hooks/useUniversalPlay"
import HorizontalScrollArea from "./HorizontalScroll"

type Props = {
  title?: string
}

const SuggestedSongsList = ({ title = "Suggested For You" }: Props) => {
  const { isSongPlaying } = usePlayer()
  const recommendationSeedId = useRecentStore((s) => s.recommendationSeedId)
  const refreshRecommendationSeed = useRecentStore(
    (s) => s.refreshRecommendationSeed
  )
  const { playEntity } = useUniversalPlay()

  useEffect(() => {
    refreshRecommendationSeed()
  }, [refreshRecommendationSeed])

  const { suggestedSongs, isPending } = useSuggestedSongs(recommendationSeedId)
  const { wrapperRef } = useHorizontalScroll(600)

  const handlePress = (item: any) => {
    playEntity({
      type: "song",
      id: item?.id,
      title: item?.name ?? item?.title,
      item,
      tracks: suggestedSongs,
    })
  }

  if (isPending || !suggestedSongs?.length) return null

  return (
    <div>
      <div className="mb-1 flex w-full items-center justify-between px-5">
        <h1 className="px-5 text-2xl font-bold">{title}</h1>
      </div>

      <div ref={wrapperRef} className="group/scroll w-full">
        <HorizontalScrollArea
          fade={true}
          showButtons={true}
          contentClassName="flex w-max px-7 pb-2"
        >
          {suggestedSongs.map((item: any, index: number) => (
            <div key={item.id ?? index} className="shrink-0">
              <MediaCard
                item={item}
                type="song"
                width={200}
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

export default SuggestedSongsList
