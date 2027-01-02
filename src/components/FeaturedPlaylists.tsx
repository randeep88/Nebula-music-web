"use client"

import MediaCard from "./MediaCard"
import { useFeaturedPlaylists } from "@/src/hooks/useHomeFeeds.ts"
import { useHorizontalScroll } from "@/src/hooks/useHorizontalScroll"
import { Button, ScrollArea } from "panelui-web"
import { useOpenSection } from "../hooks/useOpenSection"
import { useUniversalPlay } from "../hooks/useUniversalPlay"
import HorizontalScrollArea from "./HorizontalScroll"

type Props = {
  title?: string
}

const FeaturedPlaylistList = ({ title }: Props) => {
  const { openSection } = useOpenSection()
  const { resolveEntityTracks } = useUniversalPlay()

  const featuredQuery = useFeaturedPlaylists()
  const featuredPlaylists = featuredQuery.data ?? []

  const { wrapperRef } = useHorizontalScroll(600)

  if (featuredQuery.isPending || featuredPlaylists.length === 0) return null

  return (
    <div>
      <div className="mb-1 flex w-full items-center justify-between lg:px-5">
        <h1 className="lg:px-5 px-3 lg:text-2xl text-xl font-bold">{title}</h1>
        <div className="flex items-center gap-1">
          <Button
            onClick={() =>
              openSection("featured-playlists", title ?? "Featured Playlists")
            }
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
          {featuredPlaylists.map((item: any, index: number) => (
            <div key={item.id ?? index} className="w-32 shrink-0 sm:w-40 md:w-48 lg:w-50">
              <MediaCard
                item={item}
                type={item.type}
                width="100%"
                resolveTracks={() =>
                  resolveEntityTracks({
                    type: item.type ?? "playlist",
                    id: item.id,
                    item,
                  })
                }
              />
            </div>
          ))}
        </HorizontalScrollArea>
      </div>
    </div>
  )
}

export default FeaturedPlaylistList
