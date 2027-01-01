"use client"

import { memo, useCallback, useMemo } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { ResultKind, rankSearchResults } from "@/src/utils/searchRanking"
import { usePlayer } from "@/src/hooks/usePlayer"
import { useRecentStore } from "@/src/store/useRecentStore"
import MediaCard from "./MediaCard"
import { SafeImage } from "./SafeImage"
import Songs from "./Songs"
import { Button } from "panelui-web"
import { PauseCircle, PlayCircle } from "@mui/icons-material"
import { useRouter } from "next/navigation"
import { usePlayerStore } from "../store/usePlayerStore"
import useSuggestedSongs from "../hooks/useSuggestedSongs"
import { UniversalMediaType, useUniversalPlay } from "../hooks/useUniversalPlay"
import Link from "next/link"

type MediaKind = "album" | "artist" | "playlist"

const SECTION_TITLES: Record<ResultKind, string> = {
  song: "Songs",
  artist: "Artists",
  album: "Albums",
  playlist: "Playlists",
}

const subtitleOf = (kind: ResultKind, item: any) => {
  if (kind === "song") {
    const artist = item?.artists?.primary?.[0]
    return artist ? { label: artist.name, href: `/artist/${artist.id}` } : null
  }
  if (kind === "album") {
    return { label: item?.year ? `Album · ${item.year}` : "Album", href: null }
  }
  if (kind === "artist") return { label: "Artist", href: null }
  return { label: "Playlist", href: null }
}

const MediaSection = memo(
  ({
    title,
    data,
    type,
    openMedia,
  }: {
    title: string
    data: any[]
    type: MediaKind
    openMedia: (item: any, type: MediaKind) => void
  }) => {
    const { resolveEntityTracks } = useUniversalPlay()

    return (
      <section className="mb-7 w-full">
        <h2 className="mb-1 px-5 text-2xl font-semibold tracking-tighter text-white">
          {title}
        </h2>

        <div className="grid w-full auto-rows-[0] grid-cols-[repeat(auto-fill,minmax(180px,1fr))] grid-rows-1 overflow-y-hidden px-2">
          {data.map((item: any, index: number) => (
            <div key={item.id ?? index} className="min-w-0 overflow-hidden">
              <MediaCard
                width="100%"
                item={item}
                type={type}
                onPress={() => openMedia(item, type)}
                resolveTracks={() =>
                  resolveEntityTracks({ type, id: item.id, item })
                }
              />
            </div>
          ))}
        </div>
      </section>
    )
  }
)

MediaSection.displayName = "MediaSection"

const All = ({
  data,
  query,
  handlePlaySong,
  openMedia,
}: {
  data: any
  query: string
  handlePlaySong: (song: any) => void
  openMedia: (item: any, type: MediaKind) => void
}) => {
  const router = useRouter()
  const addRecent = useRecentStore((s) => s.addRecent)
  const { isSongPlaying } = usePlayer()
  const playerIsPlaying = usePlayerStore((s) => s.playing)

  const { top, kinds, lists } = useMemo(
    () => rankSearchResults(data, query),
    [data, query]
  )

  const firstSongIdAsSeed = lists?.song?.[0]?.item?.id
  const { suggestedSongs } = useSuggestedSongs(firstSongIdAsSeed)

  const handleRoute = (e: React.MouseEvent) => {
    if (!top?.item?.id) {
      console.error("Media ID is missing")
      return
    }
    addRecent(top?.item)
    const id = encodeURIComponent(String(top?.item.id))

    switch (top?.kind) {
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

  const { playEntity, getEntityPlaybackState } = useUniversalPlay()

  const handlePlaySuggestedSong = useCallback(
    (song: any) => {
      if (!song) return
      playEntity({
        type: "song",
        id: song.id,
        title: song.name ?? song.title,
        item: song,
        tracks: suggestedSongs,
      })
    },
    [playEntity, suggestedSongs]
  )

  const topPlayback = top?.item?.id
    ? getEntityPlaybackState(top.kind as UniversalMediaType, top.item.id)
    : { isPlayingFromIt: false }

  const isTopResultPlaying =
    top?.kind === "song" ? isSongPlaying(top.item) : topPlayback.isPlayingFromIt

  const handlePlayClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!top?.item) return

    playEntity({
      type: top.kind as UniversalMediaType,
      id: top.item.id,
      title: top.item.name ?? top.item.title,
      item: top.item,
      tracks: top.kind === "song" ? (data?.songs ?? [top.item]) : undefined,
    })
  }

  return (
    <div className="w-full space-y-10 pb-24">
      <div className="flex w-full items-start gap-5 px-5">
        {/* Top Result */}
        {top && (
          <section className="mb-7 min-w-100">
            <h2 className="mb-3 text-2xl font-semibold tracking-tighter text-white">
              Top result
            </h2>

            <div
              onClick={handleRoute}
              className="group relative w-full cursor-pointer flex-col items-center rounded-lg bg-white/3 p-5 pe-5 transition-all duration-300 hover:bg-white/8"
            >
              <div
                className={`size-30 shrink-0 overflow-hidden bg-neutral-800 ${
                  top.kind === "artist" ? "rounded-full" : "rounded-sm"
                }`}
              >
                <SafeImage
                  name="top result in all"
                  uri={top?.item?.image}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="mt-5 min-w-0 flex-1">
                <p
                  onClick={handleRoute}
                  className="max-w-[85%] cursor-pointer truncate text-3xl font-semibold text-white hover:underline"
                >
                  {top.item?.name}
                </p>
                {(() => {
                  const sub = subtitleOf(top.kind, top.item)
                  if (!sub) return null
                  return sub.href ? (
                    <Link
                      href={sub.href}
                      onClick={(e) => e.stopPropagation()}
                      className="block truncate text-sm text-neutral-400 hover:text-white hover:underline"
                    >
                      {sub.label}
                    </Link>
                  ) : (
                    <p className="truncate text-sm text-neutral-400">
                      {sub.label}
                    </p>
                  )
                })()}
              </div>
              <Button
                variant="ghost"
                type="button"
                size="icon-lg"
                onClick={handlePlayClick}
                className={`absolute right-7 bottom-0 transform ${
                  isTopResultPlaying
                    ? "-translate-y-7 opacity-100"
                    : "opacity-0 group-hover:-translate-y-7 group-hover:opacity-100"
                } rounded-full p-0 transition-all duration-300 hover:bg-transparent!`}
              >
                {isTopResultPlaying && playerIsPlaying ? (
                  <PauseCircle sx={{ fontSize: 60 }} className="text-primary" />
                ) : (
                  <PlayCircle sx={{ fontSize: 60 }} className="text-primary" />
                )}
              </Button>
            </div>
          </section>
        )}

        {/* songs */}
        {kinds.map((kind) => {
          const items = lists[kind]
            .filter((entry) => entry !== top)
            .map((entry) => entry.item)

          if (items.length === 0) return null

          if (kind === "song") {
            return (
              <section key={kind} className="w-full min-w-150">
                <h2 className="mb-1 text-2xl font-semibold tracking-tighter text-white">
                  {SECTION_TITLES[kind]}
                </h2>
                <div className="flex flex-col gap-1">
                  {items.slice(0, 4).map((song: any, index: number) => (
                    <Songs
                      showAlbumName={false}
                      key={song.id ?? String(index)}
                      item={song}
                      handlePlaySong={handlePlaySong}
                    />
                  ))}
                </div>
              </section>
            )
          }
        })}
      </div>

      {/* remaining content */}
      <div className="space-y-10">
        {kinds.map((kind) => {
          if (kind === "song") return null

          const items = lists[kind]
            .filter((entry) => entry !== top)
            .map((entry) => entry.item)

          if (items.length === 0) return null

          return (
            <MediaSection
              key={kind}
              title={SECTION_TITLES[kind]}
              data={items}
              type={kind as MediaKind}
              openMedia={openMedia}
            />
          )
        })}
      </div>

      {/* Suggested songs */}
      {suggestedSongs?.length > 0 && (
        <section className="space-y-3">
          <h2 className="px-5 text-2xl font-semibold tracking-tighter text-white">
            Recommended Songs
          </h2>

          <div className="flex flex-col gap-1 px-5">
            {suggestedSongs.slice(0, 10).map((song: any, index: number) => (
              <Songs
                key={song?.id ?? index}
                item={song}
                handlePlaySong={() => handlePlaySuggestedSong(song)}
                showAlbumName={false}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

export default All
