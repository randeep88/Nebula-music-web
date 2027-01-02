"use client"

import React, { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { SafeImage } from "./SafeImage"
import SongOptionsSheet from "./SongOptionsSheet"
import MediaOptionsSheet from "./MediaOptionsSheet"
import { Button } from "panelui-web"
import { useRecentStore } from "../store/useRecentStore"
import { toSongRecent } from "../utils/songUtils"
import { PauseCircle, PlayCircle } from "@mui/icons-material"
import { getArtists } from "./Songs"
import Link from "next/link"
import { getEntityImage, usePlayStatsStore } from "../store/usePlayStatsStore"
import { useUniversalPlay } from "../hooks/useUniversalPlay"

type MediaType = "album" | "artist" | "playlist" | "song"

type MediaCardProps = {
  isMyPlaylist?: boolean
  item: any
  resolveTracks?: any
  showMore?: boolean
  playlistId?: any
  showArtistNames?: boolean
  type: MediaType
  width?: number | string
  trigger?: boolean
  isPlaying?: boolean
  onPress?: () => void
  showPlayButton?: boolean
}

const getArtistName = (item: any) => {
  const artists =
    item?.artists?.primary || item?.all_artists || item?.primary_artists
  if (Array.isArray(artists) && artists.length > 0) {
    return artists.map((a: any) => a?.name).join(", ")
  }
  return item?.primaryArtists ?? "Unknown artist"
}

export const isInList = (list: any[], currentId?: string | number | null) => {
  if (currentId == null) return false
  return list.some((t: any) => String(t?.id) === String(currentId))
}

const config: Record<
  MediaType,
  { imageClass: string; getSubtitle: (item: any) => string }
> = {
  album: {
    imageClass: "rounded-md",
    getSubtitle: (item) => (item?.year ? `${item.year} • Album` : "Album"),
  },
  artist: {
    imageClass: "rounded-full",
    getSubtitle: () => "Artist",
  },
  playlist: {
    imageClass: "rounded-md",
    getSubtitle: () => "Playlist",
  },
  song: {
    imageClass: "rounded-md",
    getSubtitle: (item) => getArtistName(item),
  },
}

const MediaCard = ({
  item,
  type,
  playlistId,
  width = "100%",
  isPlaying = false,
  onPress,
  resolveTracks,
  showMore = true,
  showPlayButton = true,
  isMyPlaylist,
}: MediaCardProps) => {
  const router = useRouter()
  const { imageClass } = config[type] ?? config.song
  const [sheetOpen, setSheetOpen] = useState(false)
  const [tracks, setTracks] = useState<any[]>(() =>
    (item?.songs ?? []).filter((t: any) => t?.id)
  )
  const [isResolvingMenu, setIsResolvingMenu] = useState(false)
  const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 })

  const addRecent = useRecentStore((s) => s.addRecent)
  const { playEntity, getEntityPlaybackState, resolveEntityTracks } =
    useUniversalPlay()

  const entityType = isMyPlaylist ? "my-playlist" : type
  const { isPlayingFromIt, isShuffledFromIt } = getEntityPlaybackState(
    entityType,
    item?.id
  )
  const showPause = type === "song" ? isPlaying : isPlayingFromIt
  const showPlaying = isPlaying || isPlayingFromIt

  const artists = useMemo(() => {
    const list = getArtists(item)

    return Array.from(
      new Map(
        list
          .filter((artist: any) => artist?.id)
          .map((artist: any) => [String(artist.id), artist])
      ).values()
    )
  }, [item])

  const subtitle = useMemo(() => {
    if (type === "artist") return "Artist"
    if (type === "playlist") return "Playlist"

    return (
      artists
        .map((artist: any) => artist?.name)
        .filter(Boolean)
        .join(", ") ||
      item?.primaryArtists ||
      "Unknown artist"
    )
  }, [item, artists, type])

  const trackCardClick = () => {
    const mediaId = item?.id ?? item?._id
    if (!mediaId) return

    usePlayStatsStore.getState().recordClick({
      id: mediaId,
      type: entityType,
      title: item?.name ?? item?.title ?? "Unknown",
      image: getEntityImage(item),
      data: type === "song" || isMyPlaylist ? item : undefined,
    })
  }

  const handleRoute = () => {
    const mediaId = item?.id ?? item?._id

    if (!mediaId) {
      console.error("Media ID is missing", item)
      return
    }

    // trackCardClick()

    if (type === "song") {
      addRecent(toSongRecent(item))
    } else {
      addRecent(item)
    }

    const id = encodeURIComponent(String(mediaId))

    switch (type) {
      case "artist":
        router.push(`/artist/${id}`)
        break
      case "album":
        router.push(`/album/${id}`)
        break
      case "playlist":
        router.push(`/playlist/${id}`)
        break
      case "song":
        router.push(`/track/${id}`)
        break
    }
  }

  const handlePlayClick = (e: React.MouseEvent) => {
    e.stopPropagation()

    if (type === "song" && onPress) {
      trackCardClick()
      onPress()
      return
    }

    playEntity({
      type: entityType,
      id: item?.id,
      title: item?.name ?? item?.title,
      item,
      resolveTracks,
    })
  }

  const handleContextMenu = async (e: React.MouseEvent) => {
    if (!showMore) return
    e.preventDefault()
    e.stopPropagation()

    setMenuPosition({
      x: e.clientX,
      y: e.clientY,
    })
    setSheetOpen(true)

    if (type !== "song" && tracks.length === 0) {
      try {
        setIsResolvingMenu(true)
        const list = await resolveEntityTracks({
          type: entityType,
          id: item?.id,
          item,
          resolveTracks,
        })
        setTracks(list)
      } finally {
        setIsResolvingMenu(false)
      }
    }
  }

  return (
    <div
      onClick={handleRoute}
      onContextMenu={handleContextMenu}
      style={{ width }}
      className={`group/card relative flex h-fit cursor-pointer flex-col items-start rounded-lg ${sheetOpen ? "bg-white/15" : "bg-transparent"} border-0 bg-transparent p-3 transition-all select-none hover:bg-white/8 ${type !== "song" && `active:scale-[0.98]`} has-[button:active]:scale-100`}
    >
      {/* Square Cover Artwork */}
      <div className="relative aspect-square w-full">
        <div
          className={`absolute inset-0 overflow-hidden bg-neutral-900 ${imageClass}`}
        >
          <SafeImage
            name="Media Card"
            uri={item?.image ?? item?.coverImage}
            className="h-full w-full object-cover transition-transform duration-300"
          />
        </div>

        {showPlayButton && (
          <Button
            variant="ghost"
            type="button"
            size="icon-lg"
            aria-label={showPause ? "Pause" : "Play"}
            onClick={handlePlayClick}
            className={`absolute right-3 bottom-3 z-10 rounded-full bg-black! p-0! shadow-lg shadow-black/75 transition-all duration-300 ${
              showPause
                ? "-translate-y-1 opacity-100"
                : "translate-y-0 opacity-0 group-hover/card:-translate-y-1 group-hover/card:opacity-100"
            }`}
          >
            {showPause ? (
              <PauseCircle sx={{ fontSize: 55 }} className="text-primary" />
            ) : (
              <PlayCircle sx={{ fontSize: 55 }} className="text-primary" />
            )}
          </Button>
        )}
      </div>

      {/* Title, Subtitle & Actions Row */}
      <div className="flex w-full min-w-0 items-start justify-between gap-1 pt-2">
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex w-full min-w-0 items-center gap-1.5">
            <p
              className={`lg:line-clamp-2 line-clamp-1 text-left lg:text-base text-sm font-normal hover:text-white hover:underline ${
                showPlaying ? "text-primary" : "text-foreground"
              }`}
            >
              {item?.name ?? item?.title}
            </p>
          </div>
          <p className="truncate lg:text-[13px] text-xs text-neutral-400">
            {type === "artist" || type === "playlist"
              ? subtitle
              : artists.length > 0
                ? artists.map((artist: any, index: number) => (
                    <React.Fragment key={artist.id}>
                      {index > 0 && ", "}
                      <Link
                        href={`/artist/${artist.id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="hover:text-white hover:underline"
                      >
                        {artist.name}
                      </Link>
                    </React.Fragment>
                  ))
                : (item?.primaryArtists ?? "Unknown artist")}
          </p>
        </div>
      </div>

      {showMore &&
        (type === "song" ? (
          <SongOptionsSheet
            song={item}
            sheetOpen={sheetOpen}
            setSheetOpen={setSheetOpen}
            subtitle={subtitle}
            trigger={false}
            showAddButton={false}
            playlistId={playlistId}
            showRemoveFromPlaylist={!!playlistId}
            menuPosition={menuPosition}
          />
        ) : (
          <MediaOptionsSheet
            isLoading={isResolvingMenu}
            isShuffle={isShuffledFromIt}
            haveSongs={tracks.length > 0}
            isPlayingFromIt={isPlayingFromIt}
            isMyPlaylist={isMyPlaylist}
            type={type}
            item={item}
            sheetOpen={sheetOpen}
            setSheetOpen={setSheetOpen}
            subtitle={subtitle}
            resolveTracks={() =>
              resolveEntityTracks({
                type: entityType,
                id: item?.id,
                item,
                resolveTracks,
              })
            }
            menuPosition={menuPosition}
          />
        ))}
    </div>
  )
}

export default MediaCard
