"use client"

import MediaCard from "./MediaCard"
import { ScrollArea } from "panelui-web"
import { usePlayer } from "@/src/hooks/usePlayer"
import useSuggestedSongs from "@/src/hooks/useSuggestedSongs"
import { useHorizontalScroll } from "@/src/hooks/useHorizontalScroll"
import { useUniversalPlay } from "@/src/hooks/useUniversalPlay"
import HorizontalScrollArea from "./HorizontalScroll"

type Props = {
  title?: string
}

const MoreLikeThis = ({ title = "More Like This" }: Props) => {
  const { isSongPlaying, currentSong } = usePlayer()
  const { suggestedSongs } = useSuggestedSongs(currentSong?.id)
  const { playEntity } = useUniversalPlay()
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

  if (!currentSong || !suggestedSongs?.length) return null

  return (
    <div>
      <div className="mb-1 flex w-full items-center justify-between lg:px-5">
        <h1 className="px-3 text-xl font-bold lg:px-5 lg:text-2xl">{title}</h1>
      </div>

      <div ref={wrapperRef} className="group/scroll w-full">
        <HorizontalScrollArea
          fade={true}
          showButtons={true}
          contentClassName="flex w-max lg:px-7 pb-2"
        >
          {suggestedSongs.map((item: any, index: number) => (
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

export default MoreLikeThis
