"use client"

import { Spinner } from "@/components/panelui/spinner"
import DetailScreen from "@/src/components/DetailPage"
import { useAlbumData } from "@/src/hooks/useAlbumData"
import { fetchArtistData, useArtistData } from "@/src/hooks/useArtistData"
import { useLibrary } from "@/src/hooks/useLibrary"
import { useSongData } from "@/src/hooks/useSongData"
import { useQueries } from "@tanstack/react-query"
import { ExclamationMark } from "lucide-react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "panelui-web"
import { useOpenArtistSection } from "@/src/hooks/useOpenArtistSection"
import { OpenInNebula } from "@/src/components/OpenInNebula"

const TrackDetails = () => {
  const { trackId } = useParams<{ trackId: string }>()
  const router = useRouter()
  const { openArtistSection } = useOpenArtistSection()

  const { data: trackData, isPending, isError, error } = useSongData(trackId)

  const track = trackData?.[0]
  const albumId = track?.album?.id
  const { data: albumData } = useAlbumData(albumId)

  const artists = track?.artists?.primary?.length
    ? track.artists.primary
    : track?.artists?.all?.length
      ? track.artists.all
      : (track?.artists?.featured ?? [])

  const artistId = artists?.[0]?.id

  const { data: artistData } = useArtistData(artistId)

  const { libraryItems, addSong, removeSong, isAddingSong, isRemovingSong } =
    useLibrary()

  const albumSongs = albumData?.songs ?? []
  const albumTotalDuration = albumSongs.reduce(
    (sum: number, s: any) => sum + (Number(s?.duration) || 0),
    0
  )

  const albumReleaseType =
    albumSongs.length >= 1 &&
    albumSongs.length <= 3 &&
    albumTotalDuration < 1800
      ? "single"
      : albumSongs.length >= 4 &&
          albumSongs.length <= 6 &&
          albumTotalDuration < 1800
        ? "EP"
        : "album"

  const uniqueArtists = Array.from(
    new Map(
      artists.filter((a: any) => a?.id).map((a: any) => [String(a.id), a])
    ).values()
  )

  const otherArtists = uniqueArtists.slice(1)

  const otherArtistQueries = useQueries({
    queries: otherArtists.map((artist: any) => ({
      queryKey: ["artist", String(artist.id)],
      queryFn: () => fetchArtistData(String(artist.id)),
      enabled: !!artist?.id,
      staleTime: 1000 * 60 * 10,
    })),
  })

  if (isPending) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <Spinner variant="dots" className="size-8" color="white" />
      </div>
    )
  }

  if (isError || !track) {
    if (isError) {
      console.log("Track Error:", error)
    }

    return (
      <div className="flex h-full w-full items-center justify-center">
        <div className="flex flex-col items-center justify-center gap-3">
          <ExclamationMark className="rounded-lg bg-white/10 p-2" size={50} />

          <h1 className="text-xl font-bold">Could not find this song</h1>

          <Button
            onClick={() => router.back()}
            className="rounded-full"
            variant="outline"
            size="sm"
          >
            Go Back
          </Button>
        </div>
      </div>
    )
  }

  const inLibrary = !!libraryItems?.some(
    (entry) =>
      entry.type === "song" &&
      entry.success &&
      String(entry.id) === String(track.id)
  )

  const artistName = artistData?.name ?? artists?.[0]?.name ?? "Artist"

  return (
    <>
      <DetailScreen
        id={track.id}
        type="Song"
        album={track.album}
        artists={artists}
        title={track.name ?? "Unknown Song"}
        uri={track.image?.[2]?.url}
        songs={[track]}
        songProps={{ isArtist: true }}
        inLibrary={inLibrary}
        libraryLoading={isAddingSong || isRemovingSong}
        onToggleLibrary={() =>
          inLibrary ? removeSong(track.id) : addSong(track)
        }
        emptyLabel="track"
        emptyDescription="This track is not available."
        extraSections={[
          ...(artistData?.topSongs?.length
            ? [
                {
                  headerType: "simple" as const,
                  subtitle: "Popular Tracks by",
                  title: artistName,
                  type: "song" as const,
                  data: artistData.topSongs,
                  onPressItem: (item: any) => {
                    if (!item?.id) return
                    router.push(`/track/${item.id}`)
                  },
                  // onPressShowAll: () => {
                  //   if (!artistId) return
                  //   openArtistSection(
                  //     artistId,
                  //     "top-songs",
                  //     `Popular Tracks by ${artistName}`
                  //   )
                  // },
                },
              ]
            : []),

          ...(artistData?.topAlbums?.length
            ? [
                {
                  headerType: "simple" as const,
                  title: `Popular Albums by ${artistName}`,
                  type: "album" as const,
                  data: artistData.topAlbums,
                  onPressItem: (item: any) => {
                    if (!item?.id) return
                    router.push(`/album/${item.id}`)
                  },
                  onPressShowAll: () => {
                    if (!artistId) return
                    openArtistSection(
                      artistId,
                      "top-albums",
                      `Popular Albums by ${artistName}`
                    )
                  },
                },
              ]
            : []),

          ...(artistData?.singles?.length
            ? [
                {
                  headerType: "simple" as const,
                  title: `Popular Singles by ${artistName}`,
                  type: "album" as const,
                  data: artistData.singles,
                  onPressItem: (item: any) => {
                    if (!item?.id) return
                    router.push(`/album/${item.id}`)
                  },
                  onPressShowAll: () => {
                    if (!artistId) return
                    openArtistSection(artistId, "singles", "Popular Singles")
                  },
                },
              ]
            : []),

          ...otherArtists.flatMap((artist: any, idx: number) => {
            const data = otherArtistQueries[idx]?.data
            const topAlbums = data?.topAlbums ?? []

            if (!topAlbums.length) return []

            return [
              {
                headerType: "simple" as const,
                subtitle: "Popular Releases",
                title: data?.name ?? artist?.name ?? "Artist",
                type: "album" as const,
                data: topAlbums,
                onPressItem: (item: any) => {
                  if (!item?.id) return
                  router.push(`/album/${item.id}`)
                },
                onPressShowAll: () => {
                  openArtistSection(
                    artist.id,
                    "top-albums",
                    `Popular Albums by ${data?.name ?? artist.name}`
                  )
                },
              },
            ]
          }),

          ...(artistData?.similarArtists?.length
            ? [
                {
                  headerType: "simple" as const,
                  title: "Fans Also Like",
                  type: "artist" as const,
                  data: artistData.similarArtists,
                  onPressItem: (item: any) => {
                    if (!item?.id) return
                    router.push(`/artist/${item.id}`)
                  },
                  onPressShowAll: () => {
                    if (!artistId) return
                    openArtistSection(
                      artistId,
                      "similar-artists",
                      "Fans Also Like"
                    )
                  },
                },
              ]
            : []),

          ...(albumData?.songs?.length
            ? [
                {
                  headerType: "card" as const,
                  subtitle: `From the ${albumReleaseType}`,
                  title: albumData?.name ?? "Unknown Album",
                  type: "song" as const,
                  albumCoverUri: albumData?.image?.[2]?.url,
                  albumId: albumData?.id,
                  data: albumData.songs,
                  onPressItem: (item: any) => {
                    if (!item?.id) return
                    router.push(`/track/${item.id}`)
                  },
                },
              ]
            : []),
        ]}
      />
      
      <OpenInNebula trackId={trackId} />
    </>
  )
}

export default TrackDetails
