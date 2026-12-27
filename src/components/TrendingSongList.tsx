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
      <div className="mb-1 flex w-full items-center justify-between px-5">
        <h1 className="px-5 text-2xl font-bold">{title}</h1>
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

      <div className="group/scroll w-full">
        <HorizontalScrollArea
          fade={true}
          showButtons={true}
          contentClassName="flex w-max px-7 pb-2"
        >
          {trending.map((item: any, index: number) => (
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

export default TrendingSongList
