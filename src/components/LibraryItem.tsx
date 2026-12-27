"use client"

import React, { useState } from "react"
import { Pin } from "lucide-react"
import { SafeImage } from "./SafeImage"
import MediaOptionsSheet from "./MediaOptionsSheet"
import { usePathname } from "next/navigation"
import WithTooltip from "./ToolTip"
import {
  ClickEntityType,
  getEntityImage,
  usePlayStatsStore,
} from "../store/usePlayStatsStore"
import { useUniversalPlay } from "../hooks/useUniversalPlay"
import { useRecentStore } from "../store/useRecentStore"
import { toRecentItem } from "../utils/toRecentItem"

type Props = {
  item?: any
  isLibraryCollapsed: boolean
  onClick?: () => void
  uri?: string
  localImage?: string
  name: string
  type: string
  extra?: React.ReactNode
}

const LibraryItem = ({
  onClick,
  isLibraryCollapsed,
  uri,
  name,
  type,
  item,
  localImage,
  extra,
}: Props) => {
  const isArtist = type === "Artist"
  const isLikedSongs = type === "liked-songs"
  const isMyPlaylist = type === "my-playlist"
  const [optionsOpen, setOptionsOpen] = useState(false)
  const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 })
  const pathname = usePathname()
  const { addRecent } = useRecentStore()

  const entityId = isLikedSongs
    ? "liked-songs"
    : (item?.id ?? item?._id ?? item?.data?.id ?? item?.data?._id)

  const isThisItemOpen =
    entityId != null && pathname.split("/").includes(String(entityId))

  const { getEntityPlaybackState, resolveEntityTracks } = useUniversalPlay()
  const { isPlayingFromIt, isShuffledFromIt } = getEntityPlaybackState(
    isLikedSongs ? "liked-songs" : isMyPlaylist ? "my-playlist" : type,
    entityId
  )

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setMenuPosition({ x: e.clientX, y: e.clientY })
    setOptionsOpen(true)
  }

  const description = extra ? (
    isMyPlaylist || isLikedSongs ? (
      <>Playlist &bull; {extra}</>
    ) : (
      <>
        {type} &bull; {extra}
      </>
    )
  ) : (
    type
  )

  const handleItemClick = () => {
    if (!isLikedSongs) {
      addRecent(
        item,
        isMyPlaylist ? "my-playlist" : (type.toLowerCase() as any)
      )
    }

    onClick?.()
  }

  const haveSongs =
    isLikedSongs || isMyPlaylist ? (item?.data?.songs?.length ?? 0) > 0 : true

  return (
    <>
      <WithTooltip
        side="right"
        show={isLibraryCollapsed}
        title={name}
        description={description}
      >
        <button
          type="button"
          onContextMenu={handleContextMenu}
          onClick={handleItemClick}
          className={`group flex w-full cursor-pointer items-center rounded-md py-2 hover:border-white/5 hover:bg-white/10 ${
            optionsOpen || isThisItemOpen ? "bg-white/10" : "bg-transparent"
          } ${
            isLibraryCollapsed ? "justify-center px-0" : "gap-3 px-2 text-left"
          }`}
        >
          {/* Media / Cover */}
          <div
            className={`size-12 shrink-0 overflow-hidden bg-zinc-800 ${
              isArtist ? "rounded-full" : "rounded-sm"
            }`}
          >
            {localImage ? (
              <img
                src={localImage}
                alt={name || "Library item"}
                className="h-full w-full object-cover"
              />
            ) : (
              <SafeImage
                name={name || "Library item"}
                uri={uri}
                className="h-full w-full object-cover"
              />
            )}
          </div>

          {/* Content */}
          <div
            className={`grid min-w-0 transition-all duration-200 ${
              isLibraryCollapsed
                ? "flex-none grid-cols-[0fr] opacity-0"
                : "flex-1 grid-cols-[1fr] opacity-100"
            }`}
          >
            <div className="min-w-0 overflow-hidden">
              <p
                className={`truncate text-[15px] font-normal ${
                  isPlayingFromIt ? "text-primary" : "text-white"
                }`}
              >
                {name || "Unknown"}
              </p>

              <p className="truncate text-sm font-normal text-neutral-400">
                {extra ? (
                  <>
                    {isMyPlaylist || isLikedSongs ? "Playlist" : type} &bull;{" "}
                    {extra}
                  </>
                ) : (
                  type
                )}
              </p>
            </div>
          </div>

          {/* Pinned Indicator */}
          {!isLibraryCollapsed && name === "Liked Songs" && (
            <div className="me-2 shrink-0">
              <Pin
                size={16}
                className="fill-muted-foreground text-muted-foreground"
              />
            </div>
          )}
        </button>
      </WithTooltip>

      <MediaOptionsSheet
        haveSongs={haveSongs}
        isShuffle={isShuffledFromIt}
        isPlayingFromIt={isPlayingFromIt}
        sheetOpen={optionsOpen}
        setSheetOpen={setOptionsOpen}
        menuPosition={menuPosition}
        isLikedSongs={isLikedSongs}
        type={
          type === "Artist" ? "artist" : type === "Album" ? "album" : "playlist"
        }
        item={item?.data}
        isMyPlaylist={isMyPlaylist}
        resolveTracks={() =>
          resolveEntityTracks({
            type: isLikedSongs
              ? "liked-songs"
              : isMyPlaylist
                ? "my-playlist"
                : (item?.type ?? "playlist"),
            id: isLikedSongs ? "liked-songs" : item?.id,
            item,
          })
        }
      />
    </>
  )
}

export default LibraryItem
