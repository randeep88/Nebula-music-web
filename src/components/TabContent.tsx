"use client"

import { useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { Clock, Loader2, Search } from "lucide-react"
import All from "./All"
import Songs from "./Songs"
import MediaCard from "./MediaCard"
import { Empty } from "./EmptyView"
import { useRecentStore } from "../store/useRecentStore"
import { usePlayerStore } from "../store/usePlayerStore"
import { useSearchResults } from "../hooks/useSearchResults"
import { getPlaylistTracks } from "../hooks/usePlaylistData"
import { getAlbumTracks } from "../hooks/useAlbumData"
import { getArtistTracks } from "../hooks/useArtistData"
import { toRecentItem } from "../utils/toRecentItem"
import { useEffect, useRef } from "react"
import { Button } from "panelui-web"
import { useUniversalPlay } from "../hooks/useUniversalPlay"

type MediaKind = "album" | "artist" | "playlist"

type TabContentProps = {
  type: "all" | "songs" | "artists" | "albums" | "playlists" | string
}

const GENERIC_WORDS = new Set([
  "song",
  "songs",
  "hit",
  "hits",
  "music",
  "best",
  "top",
  "new",
  "latest",
  "playlist",
  "playlists",
  "album",
  "albums",
])

const RESULT_KEYS = ["songs", "albums", "artists", "playlists"]

const toArray = (value: any) =>
  Array.isArray(value) ? value : value ? [value] : []

const hasAnyResults = (data: any) =>
  !!data && RESULT_KEYS.some((key) => toArray(data?.[key]).length > 0)

const simplifyQuery = (query: string) =>
  query
    .split(/\s+/)
    .filter((word) => !GENERIC_WORDS.has(word.toLowerCase()))
    .join(" ")
    .trim()

const TabContent = ({ type }: TabContentProps) => {
  const router = useRouter()
  const tableHeaderRef = useRef<HTMLDivElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const searchQuery = usePlayerStore((state) => state.searchQuery)

  const { playEntity, resolveEntityTracks } = useUniversalPlay()

  useEffect(() => {
    const el = scroller.current
    if (!el) return

    let ticking = false

    const updateHeader = () => {
      const y = el.scrollTop

      if (tableHeaderRef.current) {
        const headerTop = tableHeaderRef.current.getBoundingClientRect().top
        const scrollerTop = el.getBoundingClientRect().top
        const isStuck = headerTop <= scrollerTop + 65

        tableHeaderRef.current.style.backgroundColor = isStuck
          ? "rgba(24, 24, 27, 0.95)"
          : "transparent"
        tableHeaderRef.current.style.borderColor = isStuck
          ? "rgba(255, 255, 255, 0.15)"
          : ""
      }
      ticking = false
    }

    const onScroll = () => {
      if (!ticking) {
        ticking = true
        window.requestAnimationFrame(updateHeader)
      }
    }

    updateHeader()
    el.addEventListener("scroll", onScroll, { passive: true })
    return () => el.removeEventListener("scroll", onScroll)
  }, [])

  const { data, isPending, isFetching } = useSearchResults(searchQuery)
  const primaryHasResults = hasAnyResults(data)
  const simplified = simplifyQuery(searchQuery)

  const fallbackQuery =
    searchQuery &&
    !isPending &&
    !isFetching &&
    !primaryHasResults &&
    simplified &&
    simplified.toLowerCase() !== searchQuery.toLowerCase()
      ? simplified
      : ""

  const { data: fallbackData, isFetching: fallbackFetching } =
    useSearchResults(fallbackQuery)

  const fallbackHasResults = !!fallbackQuery && hasAnyResults(fallbackData)
  const showingFallback =
    !!searchQuery && !primaryHasResults && fallbackHasResults

  const musicData = !searchQuery
    ? undefined
    : primaryHasResults
      ? data
      : fallbackHasResults
        ? fallbackData
        : undefined

  const effectiveQuery = showingFallback ? fallbackQuery : searchQuery

  const songs = toArray(musicData?.songs)
  const albums = toArray(musicData?.albums)
  const artists = toArray(musicData?.artists)
  const similarArtists = toArray(musicData?.artists?.similarArtists)
  const playlists = toArray(musicData?.playlists)

  const handlePlaySong = (song: any) => {
    playEntity({
      type: "song",
      id: song?.id,
      title: song?.name ?? song?.title,
      item: song,
      tracks: songs,
    })
  }

  const openMedia = (item: any, mediaType: MediaKind) => {
    router.push(`/${mediaType}/${item.id}`)
  }

  if (!musicData) {
    if (isPending || isFetching || fallbackFetching) {
      return (
        <div className="flex items-center justify-center py-40">
          <Loader2 className="h-7 w-7 animate-spin text-primary" />
        </div>
      )
    }

    return (
      <div className="flex flex-col items-center justify-center gap-1.5 py-40 text-center">
        <div className="mb-2 text-center">
          <Search className="rounded-lg bg-accent p-3" size={45} />
        </div>
        <p className="text-2xl font-semibold text-white">
          No results for “{searchQuery}”
        </p>
        <p className="text-sm text-neutral-400">Try a different search</p>
      </div>
    )
  }

  if (!["all", "songs", "artists", "albums", "playlists"].includes(type)) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 py-40">
        <p className="text-xl font-bold">Page not found</p>
        <p className="text-sm text-muted-foreground">
          Looks like you're lost. Just click the button below.
        </p>
        <Button
          variant="outline"
          className="rounded-full"
          onClick={() => router.replace("/")}
        >
          Go Home
        </Button>
      </div>
    )
  }

  const renderMediaGrid = (
    items: any[],
    mediaType: MediaKind,
    label: string
  ) => {
    if (items.length === 0) {
      return <Empty label={label} />
    }

    return (
      <div className="grid min-w-0 grid-cols-[repeat(auto-fill,minmax(180px,1fr))] px-5">
        {items.map((item: any, index: number) => (
          <MediaCard
            key={String(item.id ?? index)}
            item={item}
            width="100%"
            type={mediaType}
            resolveTracks={() =>
              resolveEntityTracks({
                type: mediaType,
                id: item.id,
                item,
              })
            }
          />
        ))}
      </div>
    )
  }

  return (
    <div className="w-full">
      {showingFallback && (
        <p className="mb-3 text-sm text-neutral-400">
          Showing results for “{fallbackQuery}”
        </p>
      )}

      {type === "all" && (
        <All
          data={musicData}
          query={effectiveQuery}
          handlePlaySong={handlePlaySong}
          openMedia={openMedia}
        />
      )}

      {type === "songs" &&
        (songs.length === 0 ? (
          <Empty label="songs" />
        ) : (
          <div className="flex flex-col gap-1 px-5 pb-24">
            <div className="tracking-tigher sticky top-14 z-30 mb-2 grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-b border-border bg-secondary px-2 py-2 text-sm text-muted-foreground transition-colors duration-200 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_auto]">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex w-10 shrink-0 items-center justify-center">
                  #
                </span>
                <span className="truncate">Title</span>
              </div>

              <div className="hidden min-w-0 ps-1 md:block">
                <span>Album</span>
              </div>

              <div className="flex shrink-0 items-center justify-end gap-3">
                <span className="w-10" />
                <div className="flex min-w-10 items-center">
                  <Clock className="h-4 w-4" />
                </div>
                <span className="w-6" />
              </div>
            </div>

            {songs.map((song: any, index: number) => (
              <Songs
                index={index + 1}
                key={String(song.id ?? index)}
                item={song}
                handlePlaySong={handlePlaySong}
              />
            ))}
          </div>
        ))}

      {type === "artists" &&
        renderMediaGrid([...artists, ...similarArtists], "artist", "artists")}

      {type === "albums" && renderMediaGrid(albums, "album", "albums")}

      {type === "playlists" &&
        renderMediaGrid(playlists, "playlist", "playlists")}
    </div>
  )
}

export default TabContent
