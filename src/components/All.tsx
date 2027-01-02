"use client"

import { memo, useCallback, useMemo } from "react"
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
        <h2 className="mb-1 lg:px-5 px-3 text-xl font-semibold tracking-tighter text-white lg:text-2xl">
          {title}
        </h2>

        <div className="grid w-full auto-rows-[0] grid-cols-[repeat(auto-fill,minmax(128px,1fr))] grid-rows-2 overflow-y-hidden lg:px-2  lg:grid-cols-[repeat(auto-fill,minmax(180px,1fr))] lg:grid-rows-1">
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
    <div className="w-full lg:space-y-10 space-y-5 pb-24">
      <div className="w-full items-start gap-5 px-3 lg:flex lg:px-5">
        {/* Top Result */}
        {top && (
          <section className="mb-7 lg:min-w-100">
            <h2 className="mb-3 text-xl font-semibold tracking-tighter text-white lg:text-2xl">
              Top result
            </h2>

            <div
              onClick={handleRoute}
              className="group relative flex w-full cursor-pointer items-center gap-3 rounded-lg bg-white/8 p-3 pe-20 transition-all duration-300 hover:bg-white/8 lg:flex-col lg:items-start lg:gap-0 lg:bg-white/3 lg:p-5 lg:pe-5"
            >
              <div
                className={`size-18 shrink-0 overflow-hidden bg-neutral-800 lg:size-30 ${
                  top.kind === "artist" ? "rounded-full" : "rounded-sm"
                }`}
              >
                <SafeImage
                  name="top result in all"
                  uri={top?.item?.image}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="min-w-0 flex-1 lg:mt-5 lg:w-full">
                <p
                  onClick={handleRoute}
                  className="cursor-pointer truncate text-xl font-semibold text-white hover:underline lg:max-w-[85%] lg:text-3xl"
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
                className={`absolute top-1/2 right-4 -translate-y-1/2 rounded-full p-0 transition-all duration-300 hover:bg-transparent! lg:top-auto lg:right-7 lg:bottom-0 lg:translate-y-0 ${
                  isTopResultPlaying
                    ? "opacity-100"
                    : "opacity-100 lg:opacity-0 lg:group-hover:-translate-y-7 lg:group-hover:opacity-100"
                }`}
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
              <section key={kind} className="w-full lg:min-w-150">
                <h2 className="mb-1 text-xl font-semibold tracking-tighter text-white lg:text-2xl">
                  {SECTION_TITLES[kind]}
                </h2>
                <div className="hidden flex-col gap-1 lg:flex">
                  {items.slice(0, 4).map((song: any, index: number) => (
                    <Songs
                      showAlbumName={false}
                      key={song.id ?? String(index)}
                      item={song}
                      handlePlaySong={handlePlaySong}
                    />
                  ))}
                </div>
                <div className="flex flex-col gap-1 lg:hidden">
                  {items.slice(0, 10).map((song: any, index: number) => (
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
      <div className="lg:space-y-10 space-y-5">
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
          <h2 className="lg:px-5 px-3 lg:text-2xl text-xl font-semibold tracking-tighter text-white">
            Recommended Songs
          </h2>

          <div className="flex flex-col gap-1 lg:px-5 px-3">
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
