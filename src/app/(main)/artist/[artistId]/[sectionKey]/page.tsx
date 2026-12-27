"use client"

import MediaCard from "@/src/components/MediaCard"
import { artistSections } from "@/src/config/artistSections"
import { getAlbumTracks } from "@/src/hooks/useAlbumData"
import { getArtistTracks, useArtistData } from "@/src/hooks/useArtistData"
import { usePlayer } from "@/src/hooks/usePlayer"
import { getPlaylistTracks } from "@/src/hooks/usePlaylistData"
import { useRecentStore } from "@/src/store/useRecentStore"
import { QueryClient, useQueryClient } from "@tanstack/react-query"
import { useParams, useRouter, useSearchParams } from "next/navigation"
import { ScrollArea, Spinner } from "panelui-web"

const ArtistSectionPage = () => {
  const { artistId, sectionKey } = useParams<{
    artistId: string
    sectionKey: string
  }>()
  const router = useRouter()
  const queryClient = useQueryClient()
  const { playSong, isSongPlaying } = usePlayer()
  const searchParams = useSearchParams()
  const { addRecent } = useRecentStore()

  const section = artistSections[sectionKey as keyof typeof artistSections]

  const { data: artist, isPending, isError } = useArtistData(artistId)

  if (!section) return <div>Section not found</div>

  if (isPending)
    return (
      <div className="flex h-full w-full items-center justify-center">
        <Spinner variant="dots" className="size-8" color="white" />
      </div>
    )

  if (isError || !artist) return <div>Something went wrong</div>

  const title = searchParams.get("title") ?? "Artist"

  const data = artist?.[section.dataKey] ?? []

  const OnPress = (item: any) => {
    if (item.type === "song") {
      playSong(item, data)
      addRecent(item)
      return
    }
    router.push(`/${item?.type}/${item?.id}`)
  }

  const handleResolveTracks = async (item: any, queryClient: QueryClient) => {
    const kind = item?.type
    if (kind === "playlist") return getPlaylistTracks(item.id, queryClient)
    if (kind === "album") return getAlbumTracks(item.id, queryClient)
    if (kind === "artist") return getArtistTracks(item.id, queryClient)
    return []
  }

  return (
    <ScrollArea>
      <h1 className="mt-10 mb-5 px-5 text-3xl font-bold">{title}</h1>

      <div className="grid min-w-0 grid-cols-[repeat(auto-fill,minmax(200px,1fr))] px-2">
        {data.map((item: any, index: number) => (
          <MediaCard
            key={String(item.id ?? index)}
            item={item}
            width={"100%"}
            type={item.type}
            isPlaying={isSongPlaying(item)}
            onPress={() => OnPress(item)}
            resolveTracks={() => handleResolveTracks(item, queryClient)}
          />
        ))}
      </div>
      <div className="h-20" />
    </ScrollArea>
  )
}

export default ArtistSectionPage
