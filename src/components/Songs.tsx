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
import { formatDuration } from "../utils/formatDuration"
import { Pause, PlayArrow } from "@mui/icons-material"
import Link from "next/link"
import WithTooltip from "./ToolTip"
import { getEntityImage, usePlayStatsStore } from "../store/usePlayStatsStore"

type SongsProps = {
  showAddedOnHover?: boolean
  variant?: "default" | "compact"
  showOptions?: boolean
  showAlbumName?: boolean
  playlistId?: string
  showRemoveFromPlaylist?: boolean
  showAddedToLiked?: boolean
  showAddButton?: boolean
  isArtist?: boolean
  isAlbum?: boolean
  item: any
  index?: number
  handlePlaySong?: (item: any) => void
  onPlay?: () => void
  playOnSingleClick?: boolean
  isActive?: boolean
  isPlaying?: boolean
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

const Songs = ({
  showAddedOnHover = false,
  variant = "default",
  showOptions = true,
  playlistId,
  showRemoveFromPlaylist = false,
  showAddButton = true,
  isAlbum = false,
  isArtist = false,
  item,
  index,
  showAlbumName = true,
  handlePlaySong,
  showAddedToLiked = !showAddButton && (isAlbum || isArtist),
  // Compact / Queue props
  onPlay,
  playOnSingleClick = false,
  isActive = false,
  isPlaying,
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
  className = "",
}: SongsProps) => {
  const [sheetOpen, setSheetOpen] = useState(false)
  const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 })

  const { isSongPlaying } = usePlayer()
  const { addSong, removeSong, isInLibrary } = useLibrary()
  const router = useRouter()

  const songId = item?.id ?? item?.mediaId

  const normalizedSong = useMemo(
    () => ({
      ...item,
      id: songId,
      name: item?.name ?? item?.title,
      image: item?.image ?? item?.artworkUrl ?? item?.artwork,
    }),
    [item, songId]
  )

  const playing = isPlaying ?? isSongPlaying(normalizedSong)
  const { currentSong } = usePlayer()
  const isCurrentSong = currentSong?.id === songId
  const isSongPaused = isCurrentSong && !playing
  const isSongInLibrary = isInLibrary("song", songId)

  const artists = useMemo(() => getArtists(item), [item])

  const subtitle = useMemo(() => {
    if (variant === "default" && isArtist) {
      return item?.album?.name ?? "Unknown album"
    }

    return (
      artists
        .map((artist: any) => artist?.name)
        .filter(Boolean)
        .join(", ") ||
      item?.primaryArtists ||
      (typeof item?.artist === "string" ? item.artist : undefined) ||
      "Unknown artist"
    )
  }, [variant, isArtist, item, artists])

  const showThumbnail = !isAlbum
  const showCoverControls = showThumbnail && index === undefined

  const toggleLiked = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()
      if (isSongInLibrary) {
        removeSong(songId)
      } else {
        addSong(normalizedSong)
      }
    },
    [isSongInLibrary, removeSong, addSong, songId, normalizedSong]
  )

  const trackSongClick = useCallback(() => {
    if (!songId) return
    usePlayStatsStore.getState().recordClick({
      id: songId,
      type: "song",
      title: normalizedSong.name ?? "Unknown",
      image: getEntityImage(normalizedSong),
      data: normalizedSong,
    })
  }, [songId, normalizedSong])

  const handlePlayClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()
      trackSongClick()
      if (onPlay) onPlay()
      else handlePlaySong?.(item)
    },
    [trackSongClick, onPlay, handlePlaySong, item]
  )

  const handleAlbumClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()
      const albumId = item?.album?.id
      if (albumId) router.push(`/album/${albumId}`)
    },
    [item, router]
  )

  const handleContextMenu = useCallback(
    (e: React.MouseEvent) => {
      const canOpen = variant === "compact" ? showContextMenu : showOptions
      if (!canOpen) return

      e.preventDefault()
      e.stopPropagation()

      setMenuPosition({
        x: e.clientX,
        y: e.clientY,
      })

      setSheetOpen(true)
    },
    [variant, showContextMenu, showOptions]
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

  // ================= COMPACT VARIANT (Queue / Sidebar) =================
  if (variant === "compact") {
    const highlighted = isActive || playing

    const triggerCompactPlay = () => {
      trackSongClick()
      if (onPlay) onPlay()
      else handlePlaySong?.(item)
    }

    return (
      <div
        draggable={draggable}
        onDragStart={draggable ? onDragStart : undefined}
        onDragOver={draggable ? onDragOver : undefined}
        onDrop={draggable ? onDrop : undefined}
        onDragEnd={draggable ? onDragEnd : undefined}
        onClick={playOnSingleClick ? triggerCompactPlay : undefined}
        onDoubleClick={!playOnSingleClick ? triggerCompactPlay : undefined}
        onContextMenu={handleContextMenu}
        className={`group flex w-full min-w-0 cursor-pointer items-center gap-3 ${sheetOpen ? "bg-white/15" : "bg-transparent"} rounded-md p-1.5 select-none hover:bg-white/10 ${
          draggable
            ? isDragOver
              ? "border-t-2 border-primary"
              : "border-t-2 border-transparent"
            : ""
        } ${className}`}
      >
        {/* Artwork */}
        {showThumbnail && (
          <div className="relative size-12 shrink-0 overflow-hidden rounded-sm bg-neutral-800">
            <SafeImage
              name="Song Card"
              uri={item?.image ?? item?.artwork}
              className="h-full w-full object-cover"
            />

            {showCoverControls && (
              <div
                className={`absolute inset-0 flex items-center justify-center bg-black/55 ${
                  playing ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                }`}
              >
                {playing && (
                  <img
                    src="/assets/images/gif1.gif"
                    alt="Playing"
                    className="size-4 object-contain group-hover:hidden"
                  />
                )}

                <button
                  type="button"
                  aria-label={playing ? "Pause" : "Play"}
                  onClick={handlePlayClick}
                  className={`size-full cursor-pointer items-center justify-center text-white ${
                    playing ? "hidden group-hover:flex" : "flex"
                  }`}
                >
                  {playing ? (
                    <Pause sx={{ fontSize: 22 }} />
                  ) : (
                    <PlayArrow sx={{ fontSize: 22 }} />
                  )}
                </button>
              </div>
            )}
          </div>
        )}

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
                trackSongClick()
                router.push(`/track/${songId}`)
              }}
              className={`inline-block max-w-full truncate text-[15px] font-normal hover:text-white hover:underline ${isSongPaused && "text-primary"} ${
                highlighted ? "text-primary" : "text-white"
              }`}
            >
              {normalizedSong.name}
            </p>
          </div>

          <div className="flex min-w-0 items-center gap-1.5">
            {item?.explicit && (
              <span className="flex size-3.5 shrink-0 items-center justify-center rounded-xs bg-neutral-500 text-[9px] font-bold text-neutral-950">
                E
              </span>
            )}

            <p className="inline-block max-w-full truncate text-[13px] text-neutral-400 group-hover:text-white">
              {artists.length > 0
                ? artists.map((artist: any, idx: number) => (
                    <React.Fragment key={artist?.id ?? idx}>
                      {idx > 0 && ", "}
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

        {/* Compact Actions */}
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
          <div
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
          >
            <SongOptionsSheet
              menuPosition={menuPosition}
              song={normalizedSong}
              setSheetOpen={setSheetOpen}
              sheetOpen={sheetOpen}
              subtitle={subtitle}
              showAddButton={showAddButton}
              playlistId={playlistId}
              showRemoveFromPlaylist={showRemoveFromPlaylist}
              isAlbum={true}
              isArtist={true}
            />
          </div>
        )}
      </div>
    )
  }

  // ================= DEFAULT VARIANT (Exact Original Logic) =================
  return (
    <div
      onDoubleClick={() => {
        trackSongClick()
        handlePlaySong?.(item)
      }}
      onContextMenu={handleContextMenu}
      className={`group grid w-full min-w-0 cursor-pointer items-center ${sheetOpen ? "bg-white/15" : "bg-transparent"} gap-4 rounded-md p-1.5 select-none hover:bg-white/10 ${
        showAlbumName && !isAlbum
          ? "grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_auto]"
          : "grid-cols-[minmax(0,1fr)_auto]"
      }`}
    >
      {/* ================= LEFT: INDEX / COVER / TITLE ================= */}
      <div className="flex min-w-0 items-center gap-3">
        {index !== undefined && (
          <div className="relative flex w-8 shrink-0 items-center justify-center text-sm text-neutral-400">
            <span
              className={`tabular-nums ${isSongPaused && "text-primary"} ${
                playing ? "hidden" : "group-hover:hidden"
              }`}
            >
              {index}
            </span>

            {playing && (
              <img
                src="/assets/images/gif1.gif"
                alt="Playing"
                className="size-4 object-contain group-hover:hidden"
              />
            )}

            <button
              type="button"
              aria-label={playing ? "Pause" : "Play"}
              onClick={handlePlayClick}
              className="hidden cursor-pointer items-center justify-center text-white group-hover:flex"
            >
              {playing ? (
                <Pause sx={{ fontSize: 20 }} />
              ) : (
                <PlayArrow sx={{ fontSize: 20 }} />
              )}
            </button>
          </div>
        )}

        {showThumbnail && (
          <div className="relative size-11 shrink-0 overflow-hidden rounded-sm bg-neutral-800">
            <SafeImage
              name="Song Card"
              uri={item?.image ?? item?.artwork}
              className="h-full w-full object-cover"
            />

            {showCoverControls && (
              <div
                className={`absolute inset-0 flex items-center justify-center bg-black/55 ${
                  playing ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                }`}
              >
                {playing && (
                  <img
                    src="/assets/images/gif1.gif"
                    alt="Playing"
                    className="size-4 object-contain group-hover:hidden"
                  />
                )}

                <button
                  type="button"
                  aria-label={playing ? "Pause" : "Play"}
                  onClick={handlePlayClick}
                  className={`size-full cursor-pointer items-center justify-center text-white ${
                    playing ? "hidden group-hover:flex" : "flex"
                  }`}
                >
                  {playing ? (
                    <Pause sx={{ fontSize: 22 }} />
                  ) : (
                    <PlayArrow sx={{ fontSize: 22 }} />
                  )}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Title & Subtitle */}
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <div className="flex min-w-0 items-center gap-0.5">
            <p
              onClick={() => {
                if (!songId) return
                trackSongClick()
                router.push(`/track/${songId}`)
              }}
              className={`truncate text-[15px] font-normal tracking-normal hover:text-white hover:underline ${
                playing || isSongPaused ? "text-primary" : "text-white"
              }`}
            >
              {item?.name ?? item?.title}
            </p>
          </div>

          <div className="flex min-w-0 items-center gap-0.5">
            {item?.explicitContent && (
              <>
                <Icon
                  name="explicit"
                  filled
                  size={17}
                  className="text-muted-foreground"
                />
              </>
            )}
            <p className="inline-block max-w-full truncate text-[13px] tracking-normal text-neutral-400 group-hover:text-white">
              {artists.length > 0
                ? artists.map((artist: any, idx: number) => (
                    <React.Fragment key={artist?.id ?? idx}>
                      {idx > 0 && ", "}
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
                : (item?.primaryArtists ?? "Unknown artist")}
            </p>
          </div>
        </div>
      </div>

      {/* ================= MIDDLE: ALBUM NAME ================= */}
      {showAlbumName && !isAlbum && (
        <div className="hidden min-w-0 md:block">
          <p
            onClick={handleAlbumClick}
            title={item?.album?.name}
            className="inline-block max-w-full min-w-0 cursor-pointer truncate text-[13px] text-neutral-400 transition-colors group-hover:text-white hover:text-white hover:underline"
          >
            {item?.album?.name}
          </p>
        </div>
      )}

      {/* ================= RIGHT: LIKED + DURATION + OPTIONS ================= */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex shrink-0 items-center justify-end gap-4"
      >
        {(showAddButton || showAddedToLiked) && (
          <WithTooltip
            text={
              isSongInLibrary ? "Remove from Liked Songs" : "Add to liked Songs"
            }
          >
            <Button
              type="button"
              variant="ghost"
              onClick={toggleLiked}
              aria-label={
                isSongInLibrary
                  ? "Remove from Liked Songs"
                  : "Add to Liked Songs"
              }
              className={`rounded-full p-0 transition-opacity hover:bg-transparent! ${
                isSongInLibrary && !showAddedOnHover
                  ? "opacity-100"
                  : "opacity-100 group-hover:opacity-100 lg:opacity-0"
              }`}
            >
              {isSongInLibrary ? (
                <Icon
                  filled
                  name="check_circle"
                  size={18}
                  className="text-primary"
                />
              ) : (
                <Icon
                  name="add_circle"
                  size={18}
                  className="text-neutral-400 hover:text-white"
                />
              )}
            </Button>
          </WithTooltip>
        )}

        <p className="min-w-[38px] text-right text-[13px] text-neutral-400 tabular-nums">
          {formatDuration(item?.duration)}
        </p>

        {showOptions && (
          <div
            className={`transition-opacity ${
              sheetOpen
                ? "opacity-100"
                : "opacity-100 group-hover:opacity-100 lg:opacity-0"
            }`}
          >
            <WithTooltip text="More">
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
            </WithTooltip>
          </div>
        )}
      </div>

      {showOptions && (
        <div
          className="hidden"
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <SongOptionsSheet
            menuPosition={menuPosition}
            song={normalizedSong}
            setSheetOpen={setSheetOpen}
            sheetOpen={sheetOpen}
            subtitle={subtitle}
            showAddButton={false}
            playlistId={playlistId}
            showRemoveFromPlaylist={showRemoveFromPlaylist}
            isAlbum={isAlbum}
            isArtist={isArtist}
          />
        </div>
      )}
    </div>
  )
}

export default memo(Songs)
