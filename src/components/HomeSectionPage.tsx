"use client"

import MediaCard from "./MediaCard"
import { usePlayer } from "@/src/hooks/usePlayer"
import useLastPlayedSong from "@/src/hooks/useLastPlayedSong"
import { useRecentStore } from "@/src/store/useRecentStore"
import { usePlayerStore } from "@/src/store/usePlayerStore"
import { getSongId, toSongRecent } from "@/src/utils/songUtils"
import { getAlbumTracks } from "@/src/hooks/useAlbumData"
import { getPlaylistTracks } from "@/src/hooks/usePlaylistData"
import { useQueryClient } from "@tanstack/react-query"
import { useParams, useSearchParams } from "next/navigation"
import { ScrollArea, Spinner } from "panelui-web"
import { homeSections } from "../config/sections"
import {
  useFeaturedPlaylists,
  useNewReleases,
  useTrending,
} from "../hooks/useHomeFeeds.ts"
import useMyPlaylist from "../hooks/useMyPlaylist"
import { useCallback } from "react"
import { getSongDetails } from "../hooks/useSongData"

const HomeSectionPage = () => {
  const { sectionKey } = useParams<{ sectionKey: string }>()
  const searchParams = useSearchParams()

  const title = searchParams.get("title") ?? "Home"
  const isTrending = sectionKey.startsWith("trending-")

  const language = isTrending
    ? (sectionKey.replace("trending-", "") as "punjabi" | "hindi" | "english")
    : undefined

  const section = homeSections[sectionKey as keyof typeof homeSections]

  if (!section) {
    return <div className="p-5">Section not found</div>
  }

  return (
    <ScrollArea>
      <h1 className="mt-10 mb-5 px-5 text-3xl font-bold">{title}</h1>

      {isTrending && language && <TrendingSection language={language} />}

      {sectionKey === "new-releases" && <NewReleasesSection />}

      {sectionKey === "featured-playlists" && <FeaturedPlaylistsSection />}
      {sectionKey === "playlist" && <MyPlaylistsSection />}

      <div className="h-20" />
    </ScrollArea>
  )
}

const MediaGrid = ({ children }: { children: React.ReactNode }) => (
  <div className="grid min-w-0 grid-cols-[repeat(auto-fill,minmax(180px,1fr))] px-2">
    {children}
  </div>
)

const TrendingSection = ({ language }: { language: string }) => {
  const query = useTrending(language as "punjabi" | "hindi" | "english")
  const data = query.data ?? []

  const { playSong, isSongPlaying } = usePlayer()
  const { setPlaybackContext } = usePlayerStore()
  const { updateLastPlayedSong } = useLastPlayedSong()
  const addRecent = useRecentStore((s) => s.addRecent)

  const handlePress = (item: any) => {
    addRecent(toSongRecent(item))

    setPlaybackContext({
      type: "album",
      title: item.album.name,
      id: item.album.id,
    })

    playSong(item, data)
    updateLastPlayedSong(getSongId(item))
  }

  if (query.isPending)
    return (
      <div className="flex h-full w-full items-center justify-center">
        <Spinner variant="dots" className="size-8" color="white" />
      </div>
    )
  if (query.isError) return <p>Unable to load trending songs.</p>

  return (
    <MediaGrid>
      {data.map((item: any, index: number) => (
        <MediaCard
          key={item.id ?? index}
          item={item}
          type="song"
          width="100%"
          isPlaying={isSongPlaying(item)}
          onPress={() => handlePress(item)}
        />
      ))}
    </MediaGrid>
  )
}

const NewReleasesSection = () => {
  const queryClient = useQueryClient()
  const query = useNewReleases()
  const data = query.data ?? []

  const { playSong, isSongPlaying } = usePlayer()
  const { updateLastPlayedSong } = useLastPlayedSong()
  const addRecent = useRecentStore((s) => s.addRecent)

  const songs = data.filter((item: any) => item.type === "song")

  const handlePress = (item: any) => {
    addRecent(toSongRecent(item))
    playSong(item, songs)
    updateLastPlayedSong(getSongId(item))
  }

  const handleResolveTracks = async (item: any) => {
    if (item.type === "album") {
      return getAlbumTracks(item.id, queryClient)
    }

    return []
  }

  if (query.isPending)
    return (
      <div className="flex h-full w-full items-center justify-center">
        <Spinner variant="dots" className="size-8" color="white" />
      </div>
    )
  if (query.isError) return <p>Unable to load new releases.</p>

  return (
    <MediaGrid>
      {data.map((item: any, index: number) => (
        <MediaCard
          key={item.id ?? index}
          item={item}
          type={item.type}
          width="100%"
          isPlaying={isSongPlaying(item)}
          resolveTracks={() => handleResolveTracks(item)}
          onPress={() => {
            if (item.type === "song") handlePress(item)
          }}
        />
      ))}
    </MediaGrid>
  )
}

const FeaturedPlaylistsSection = () => {
  const queryClient = useQueryClient()
  const query = useFeaturedPlaylists()
  const data = query.data ?? []

  const handleResolveTracks = async (item: any) => {
    if (item.type === "playlist") {
      return getPlaylistTracks(item.id, queryClient)
    }

    return []
  }

  if (query.isPending)
    return (
      <div className="flex h-full w-full items-center justify-center">
        <Spinner variant="dots" className="size-8" color="white" />
      </div>
    )
  if (query.isError) return <p>Unable to load featured playlists.</p>

  return (
    <MediaGrid>
      {data.map((item: any, index: number) => (
        <MediaCard
          key={item.id ?? index}
          item={item}
          type={item.type}
          width="100%"
          resolveTracks={() => handleResolveTracks(item)}
        />
      ))}
    </MediaGrid>
  )
}
const MyPlaylistsSection = () => {
  const queryClient = useQueryClient()
  const query = useMyPlaylist()
  const data = query.myPlaylists ?? []

  const handleResolve = useCallback(
    async (item: any) => {
      const songIds: string[] = item?.songs ?? []

      if (!songIds.length) return []

      const queries = await Promise.all(
        songIds.map((songId) =>
          queryClient.fetchQuery({
            queryKey: ["song-details", String(songId)],
            queryFn: () => getSongDetails(songId),
            staleTime: 60 * 60 * 1000,
          })
        )
      )

      return queries.flatMap((song) => song ?? [])
    },
    [queryClient]
  )

  if (query.loadingPlaylists)
    return (
      <div className="flex h-full w-full items-center justify-center">
        <Spinner variant="dots" className="size-8" color="white" />
      </div>
    )

  return (
    <MediaGrid>
      {data.map((item: any, index: number) => (
        <MediaCard
          key={item.id ?? index}
          item={item}
          type="playlist"
          width="100%"
          resolveTracks={() => handleResolve(item)}
        />
      ))}
    </MediaGrid>
  )
}

export default HomeSectionPage
