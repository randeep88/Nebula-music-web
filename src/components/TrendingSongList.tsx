"use client"

import { Button, ScrollArea } from "panelui-web"
import MediaCard from "./MediaCard"
import { usePlayer } from "@/src/hooks/usePlayer"
import { useTrending } from "@/src/hooks/useHomeFeeds.ts"
import { useHorizontalScroll } from "@/src/hooks/useHorizontalScroll"
import { useOpenSection } from "../hooks/useOpenSection"
import { useUniversalPlay } from "../hooks/useUniversalPlay"
import HorizontalScrollArea from "./HorizontalScroll"

type Props = {
  title: string
  language: "punjabi" | "hindi" | "english"
}

const TrendingSongList = ({ title, language = "punjabi" }: Props) => {
  const { openSection } = useOpenSection()
  const trendingQuery = useTrending(language)
  const trending = trendingQuery.data ?? []

  const { isSongPlaying } = usePlayer()
  const { playEntity } = useUniversalPlay()
  const { wrapperRef } = useHorizontalScroll(600)

  const handlePress = (item: any) => {
    playEntity({
      type: "song",
      id: item?.id,
      title: item?.name ?? item?.title,
      item,
      tracks: trending,
    })
  }

  if (trendingQuery.isPending || trending.length === 0) return null

  return (
    <div>
      <div className="mb-1 flex w-full items-center justify-between lg:px-5">
        <h1 className="lg:px-5 px-3 lg:text-2xl text-xl font-bold">{title}</h1>
        <div className="flex items-center gap-1">
          <Button
            onClick={() => openSection(`trending-${language}`, `${title}`)}
            variant="link"
            className="text-muted-foreground"
          >
            Show All
          </Button>
        </div>
      </div>

      <HorizontalScrollArea
        fade={true}
        showButtons={true}
        contentClassName="flex w-max lg:px-7 pb-2"
      >
        {trending.map((item: any, index: number) => (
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
  )
}

export default TrendingSongList
