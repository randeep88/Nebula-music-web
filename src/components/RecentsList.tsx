"use client"

import { Button, ScrollArea } from "panelui-web"
import { RecentItem, useRecentStore } from "@/src/store/useRecentStore"
import { usePlayer } from "@/src/hooks/usePlayer"
import { useHorizontalScroll } from "@/src/hooks/useHorizontalScroll"
import { useUniversalPlay } from "@/src/hooks/useUniversalPlay"
import MediaCard from "./MediaCard"
import HorizontalScrollArea from "./HorizontalScroll"
import ClearRecentDialog from "./ClearRecentDialog"
import { useState } from "react"

type Props = {
  title?: string
  onPress: (item: RecentItem) => void
}

const getRawEntity = (item: any) => {
  let curr = item
  while (
    curr &&
    typeof curr === "object" &&
    curr.data &&
    !curr.downloadUrl &&
    !curr.artists &&
    !curr.songs
  ) {
    curr = curr.data
  }
  return curr
}

const RecentsList = ({ title = "Recents", onPress }: Props) => {
  const recents = useRecentStore((s) => s.recents)
  const clearRecents = useRecentStore((s) => s.clearRecents)
  const { isSongPlaying } = usePlayer()
  const { resolveEntityTracks } = useUniversalPlay()
  const { wrapperRef } = useHorizontalScroll(600)

  const [open, setOpen] = useState(false)

  if (!recents?.length) return null

  return (
    <div>
      <div className="mb-1 flex w-full items-center justify-between px-5">
        <h1 className="px-5 text-2xl font-bold">{title}</h1>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            onClick={() => setOpen(true)}
            variant="ghost"
            className="rounded-full hover:bg-transparent!"
          >
            Clear
          </Button>
        </div>
      </div>

      <div ref={wrapperRef} className="group/scroll w-full">
        <HorizontalScrollArea
          fade={true}
          showButtons={true}
          contentClassName="flex w-max px-7 pb-2"
        >
          {recents.map((item: RecentItem, index: number) => {
            const raw = getRawEntity(item)
            const cardItem = {
              ...raw,
              id: raw?.id ?? raw?._id ?? item.id,
              name: raw?.name ?? raw?.title ?? item.title,
              image: raw?.image ?? raw?.coverImage ?? item.image,
            }
            const isMyPlaylist =
              cardItem?.type === "my-playlist" ||
              Boolean(cardItem?._id && Array.isArray(cardItem?.songs))

            return (
              <div
                key={`${item.type}-${item.id ?? index}`}
                className="shrink-0"
              >
                <MediaCard
                  width={200}
                  item={cardItem}
                  type={item.type}
                  isMyPlaylist={isMyPlaylist}
                  isPlaying={
                    item.type === "song" ? isSongPlaying(cardItem) : false
                  }
                  resolveTracks={() =>
                    resolveEntityTracks({
                      type: isMyPlaylist ? "my-playlist" : item.type,
                      id: cardItem.id,
                      item: cardItem,
                    })
                  }
                  onPress={() => onPress({ ...item, data: cardItem })}
                />
              </div>
            )
          })}
        </HorizontalScrollArea>
      </div>

      <ClearRecentDialog
        onConfirm={clearRecents}
        onOpenChange={setOpen}
        open={open}
      />
    </div>
  )
}

export default RecentsList
