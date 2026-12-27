"use client"

import DetailScreen from "@/src/components/DetailPage"
import { useArtistData } from "@/src/hooks/useArtistData"
import { useLibrary } from "@/src/hooks/useLibrary"
import { useOpenArtistSection } from "@/src/hooks/useOpenArtistSection"
import { formatNumbers } from "@/src/utils/formatNumbers"
import { ExclamationMark } from "lucide-react"
import { useParams, useRouter } from "next/navigation"
import { Button, Spinner } from "panelui-web"

const ArtistDetails = () => {
  const router = useRouter()
  const { openArtistSection } = useOpenArtistSection()
  const { artistId } = useParams<{ artistId: string }>()

  const { data: artist, isPending } = useArtistData(artistId)
  const { libraryItems, addArtist, removeArtist } = useLibrary()

  if (isPending) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <Spinner variant="dots" className="size-8" color="white" />
      </div>
    )
  }

  if (!isPending && artist === undefined) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <div className="flex flex-col items-center justify-center gap-3">
          <ExclamationMark className="rounded-lg bg-white/10 p-2" size={50} />
          <h1 className="text-xl font-bold">Could not find this artist</h1>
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
    (entry) => entry.type === "artist" && entry.success && entry.id === artistId
  )

  return (
    <DetailScreen
      id={artist?.id}
      type="Artist"
      title={artist?.name ?? "Artist"}
      uri={artist?.image?.[2]?.url}
      verified={artist?.isVerified}
      subtitle={`${formatNumbers(Number(artist?.followerCount))} followers`}
      songs={artist?.topSongs ?? artist?.songs ?? []}
      songsTitle="Popular"
      songProps={{ isArtist: true, showAddButton: false }}
      inLibrary={inLibrary}
      onToggleLibrary={() =>
        inLibrary ? removeArtist(artistId) : addArtist(artistId)
      }
      sections={[
        {
          title: "Singles",
          type: "album",
          data: artist?.singles ?? [],
          onPressItem: (item) => router.push(`/${item?.type}/${item?.id}`),
          onPressShowAll: () =>
            openArtistSection(artistId, "singles", "Singles"),
        },
        {
          title: "Top Albums",
          type: "album",
          data: artist?.topAlbums ?? [],
          onPressItem: (item) => router.push(`/${item?.type}/${item?.id}`),
          onPressShowAll: () =>
            openArtistSection(artistId, "top-albums", "Top Albums"),
        },
        {
          title: "Similar Artists",
          type: "artist",
          data: artist?.similarArtists ?? [],
          onPressItem: (item) => router.push(`/${item?.type}/${item?.id}`),
          onPressShowAll: () =>
            openArtistSection(artistId, "similar-artists", "Similar Artists"),
        },
      ]}
    />
  )
}

export default ArtistDetails
