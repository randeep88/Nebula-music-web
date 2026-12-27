"use client"

import React, { memo, useCallback, useMemo, useState } from "react"
import { GripVertical, X } from "lucide-react"
import { useLibrary } from "@/src/hooks/useLibrary"
import { usePlayer } from "@/src/hooks/usePlayer"
import { SafeImage } from "./SafeImage"
import SongOptionsSheet from "./SongOptionsSheet"
import { useRouter } from "next/navigation"
import { Icon } from "./Icon"
import { Button } from "panelui-web"
import Link from "next/link"

type SimpleSongsProps = {
  item: any
  handlePlaySong?: (item: any) => void
  onPlay?: () => void
  playOnSingleClick?: boolean
  isActive?: boolean
  isPlaying?: boolean
  showOptions?: boolean
  showContextMenu?: boolean
  showPlayingIndicator?: boolean
  showDragHandle?: boolean
  showRemoveButton?: boolean
  onRemove?: () => void
  draggable?: boolean
  isDragOver?: boolean
  onDragStart?: () => void
  onDragOver?: (e: React.DragEvent) => void
  onDrop?: () => void
  onDragEnd?: () => void
  playlistId?: string
  showRemoveFromPlaylist?: boolean
  showAddButton?: boolean
  isAlbum?: boolean
  isArtist?: boolean
  className?: string
}

export const getArtists = (item: any) => {
  const artists =
    item?.artists?.primary ||
    item?.all_artists ||
    item?.primary_artists ||
    item?.artists ||
    item?.artist

  return Array.isArray(artists) ? artists : []
}

const SimpleSongs = ({
  item,
  handlePlaySong,
  onPlay,
  playOnSingleClick = false,
  isActive = false,
  isPlaying,
  showOptions = true,
  showContextMenu = true,
  showPlayingIndicator = false,
  showDragHandle = false,
  showRemoveButton = false,
  onRemove,
  draggable = false,
  isDragOver = false,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
  playlistId,
  showRemoveFromPlaylist = false,
  showAddButton = true,
  isAlbum = true,
  isArtist = true,
  className = "",
}: SimpleSongsProps) => {
  const [sheetOpen, setSheetOpen] = useState(false)
  const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 })

  const { isSongPlaying } = usePlayer()
  const { addSong, removeSong, isInLibrary } = useLibrary()
  const router = useRouter()

  const playing = isPlaying ?? isSongPlaying(item)
  const highlighted = isActive || playing
  const isSongInLibrary = isInLibrary("song", item?.id)

  const artists = useMemo(() => getArtists(item), [item])

  const subtitle = useMemo(() => {
    return (
      artists
        .map((artist: any) => artist?.name)
        .filter(Boolean)
        .join(", ") ||
      item?.primaryArtists ||
      (typeof item?.artist === "string" ? item.artist : undefined) ||
      "Unknown artist"
    )
  }, [item, artists])

  const triggerPlay = useCallback(() => {
    if (onPlay) onPlay()
    else handlePlaySong?.(item)
  }, [onPlay, handlePlaySong, item])

  const toggleLiked = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()
      if (isSongInLibrary) removeSong(item.id)
      else addSong(item)
    },
    [isSongInLibrary, removeSong, addSong, item]
  )

  const handleContextMenu = useCallback(
    (e: React.MouseEvent) => {
      if (!showContextMenu) return
      e.preventDefault()
      e.stopPropagation()

      setMenuPosition({
        x: e.clientX,
        y: e.clientY,
      })
      setSheetOpen(true)
    },
    [showContextMenu]
  )

  const handleMenuClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation()
      const rect = e.currentTarget.getBoundingClientRect()

      setMenuPosition({
        x: rect.right,
        y: rect.bottom + 6,
      })
      setSheetOpen(true)
    },
    []
  )

  const songId = item?.id ?? item?.mediaId

  return (
    <div
      draggable={draggable}
      onDragStart={draggable ? onDragStart : undefined}
      onDragOver={draggable ? onDragOver : undefined}
      onDrop={draggable ? onDrop : undefined}
      onDragEnd={draggable ? onDragEnd : undefined}
      onClick={playOnSingleClick ? triggerPlay : undefined}
      onDoubleClick={!playOnSingleClick ? triggerPlay : undefined}
      onContextMenu={handleContextMenu}
      className={`group flex w-full min-w-0 cursor-pointer items-center gap-3 rounded-md p-2 transition-colors select-none hover:bg-white/10 ${
        draggable
          ? isDragOver
            ? "border-t-2 border-primary"
            : "border-t-2 border-transparent"
          : ""
      } ${className}`}
    >
      {/* Artwork */}
      <div className="relative size-12 shrink-0 overflow-hidden rounded-sm bg-neutral-800">
        <SafeImage
          name={item?.name ?? item?.title ?? "Song Card"}
          uri={item?.image ?? item?.artworkUrl ?? item?.artwork}
          className="h-full w-full object-cover"
        />
      </div>

      {/* Title & Subtitle */}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex min-w-0 items-center gap-1.5">
          {showPlayingIndicator && playing && (
            <img
              src="/assets/images/gif1.gif"
              alt="Playing"
              className="size-3.5 shrink-0 object-contain"
            />
          )}
          <p
            onClick={(e) => {
              if (!songId) return
              e.stopPropagation()
              router.push(`/track/${songId}`)
            }}
            className={`truncate text-[15px] font-normal hover:text-white hover:underline ${
              highlighted ? "text-primary" : "text-white"
            }`}
          >
            {item?.name ?? item?.title}
          </p>
        </div>

        <div className="flex min-w-0 items-center gap-1.5">
          {item?.explicit && (
            <span className="flex size-3.5 shrink-0 items-center justify-center rounded-xs bg-neutral-500 text-[9px] font-bold text-neutral-950">
              E
            </span>
          )}

          <p className="truncate text-[13px] text-neutral-400 group-hover:text-white">
            {artists.length > 0
              ? artists.map((artist: any, index: number) => (
                  <React.Fragment key={artist?.id ?? index}>
                    {index > 0 && ", "}
                    {artist?.id ? (
                      <Link
                        href={`/artist/${artist.id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="hover:text-white hover:underline"
                      >
                        {artist.name}
                      </Link>
                    ) : (
                      artist?.name
                    )}
                  </React.Fragment>
                ))
              : subtitle}
          </p>
        </div>
      </div>

      {/* Actions */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`flex shrink-0 items-center gap-0.5 transition-opacity ${
          sheetOpen ? "opacity-100" : "opacity-0 group-hover:opacity-100"
        }`}
      >
        {showDragHandle && (
          <span
            title="Drag to reorder"
            className="flex size-7 cursor-grab items-center justify-center rounded-full text-neutral-400 hover:bg-white/10 hover:text-white active:cursor-grabbing"
          >
            <GripVertical size={16} />
          </span>
        )}

        {showRemoveButton && onRemove && (
          <button
            type="button"
            onClick={onRemove}
            aria-label="Remove"
            className="flex size-7 cursor-pointer items-center justify-center rounded-full text-neutral-400 hover:bg-white/10 hover:text-white"
          >
            <X size={15} />
          </button>
        )}

        {showOptions && (
          <Button
            type="button"
            onClick={handleMenuClick}
            onContextMenu={(e) => e.stopPropagation()}
            variant="ghost"
            size="icon-sm"
            aria-label="Song options"
            className="rounded-full p-0 text-neutral-400 hover:bg-transparent! hover:text-white"
          >
            <Icon name="more_horiz" size={20} />
          </Button>
        )}
      </div>

      {(showOptions || showContextMenu) && (
        <SongOptionsSheet
          menuPosition={menuPosition}
          song={item}
          setSheetOpen={setSheetOpen}
          sheetOpen={sheetOpen}
          subtitle={subtitle}
          showAddButton={showAddButton}
          playlistId={playlistId}
          showRemoveFromPlaylist={showRemoveFromPlaylist}
          isAlbum={isAlbum}
          isArtist={isArtist}
        />
      )}
    </div>
  )
}

export default memo(SimpleSongs)
