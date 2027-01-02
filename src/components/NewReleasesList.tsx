"use client"

import MediaCard from "./MediaCard"
import { Button } from "panelui-web"
import { usePlayer } from "@/src/hooks/usePlayer"
import { useNewReleases } from "@/src/hooks/useHomeFeeds.ts"
import { useHorizontalScroll } from "@/src/hooks/useHorizontalScroll"
import { useOpenSection } from "../hooks/useOpenSection"
import { useUniversalPlay } from "../hooks/useUniversalPlay"
import HorizontalScrollArea from "./HorizontalScroll"

type Props = {
  title?: string
}

const NewReleasesList = ({ title = "New Releases For You" }: Props) => {
  const newReleasesQuery = useNewReleases()
  const newReleases = newReleasesQuery.data ?? []

  const { openSection } = useOpenSection()
  const { isSongPlaying } = usePlayer()
  const { playEntity, resolveEntityTracks } = useUniversalPlay()
  const { wrapperRef } = useHorizontalScroll(600)

  const songs = newReleases.filter((item: any) => item.type === "song")

  const handleSongPress = (item: any) => {
    playEntity({
      type: "song",
      id: item?.id,
      title: item?.name ?? item?.title,
      item,
      tracks: songs,
    })
  }

  if (newReleasesQuery.isPending || newReleases.length === 0) return null

  return (
    <div>
      <div className="mb-1 flex w-full items-center justify-between lg:px-5">
        <h1 className="px-3 text-xl font-bold lg:px-5 lg:text-2xl">{title}</h1>
        <div className="flex items-center gap-2">
          <Button
            onClick={() => openSection("new-releases", title ?? "New Releases")}
            variant="link"
            className="text-muted-foreground"
          >
            Show All
          </Button>
        </div>
      </div>

      <div ref={wrapperRef} className="group/scroll w-full">
        <HorizontalScrollArea
          fade={true}
          showButtons={true}
          contentClassName="flex w-max lg:px-7 pb-2"
        >
          {newReleases.map((item: any, index: number) => (
            <div
              key={item.id ?? index}
              className="w-32 shrink-0 sm:w-40 md:w-48 lg:w-50"
            >
              <MediaCard
                item={item}
                type={item.type}
                width="100%"
                isPlaying={item.type === "song" ? isSongPlaying(item) : false}
                resolveTracks={() =>
                  resolveEntityTracks({
                    type: item.type ?? "album",
                    id: item.id,
                    item,
                  })
                }
                onPress={() => handleSongPress(item)}
              />
            </div>
          ))}
        </HorizontalScrollArea>
      </div>
    </div>
  )
}

export default NewReleasesList
