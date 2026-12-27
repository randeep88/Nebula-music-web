"use client"

import { Spinner } from "@/components/panelui/spinner"
import DetailScreen from "@/src/components/DetailPage"
import { useAlbumData } from "@/src/hooks/useAlbumData"
import { useLibrary } from "@/src/hooks/useLibrary"
import { ExclamationMark } from "lucide-react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "panelui-web"

const AlbumDetails = () => {
  const { albumId } = useParams<{
    albumId: string
  }>()

  const router = useRouter()

  const {
    data: albumDetails,
    isPending,
    isError,
    error,
  } = useAlbumData(albumId)

  const {
    libraryItems,
    addAlbum,
    removeAlbum,
    isAddingAlbum,
    isRemovingAlbum,
  } = useLibrary()

  if (isPending) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <Spinner variant="dots" className="size-8" color="white" />
      </div>
    )
  }

  if (!isPending && albumDetails === undefined) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <div className="flex flex-col items-center justify-center gap-3">
          <ExclamationMark className="rounded-lg bg-white/10 p-2" size={50} />
          <h1 className="text-xl font-bold">Could not find this album</h1>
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

  if (isError) {
    console.log("Album Error:", error)
  }

  const songs = albumDetails?.songs ?? []

  const inLibrary = !!libraryItems?.some(
    (entry) => entry.type === "album" && entry.success && entry.id === albumId
  )

  return (
    <DetailScreen
      id={albumDetails?.id}
      type="Album"
      artists={albumDetails?.artists.all}
      showAlbumInHeader={false}
      title={albumDetails?.name ?? "Album"}
      uri={albumDetails?.image?.[2]?.url}
      songs={songs}
      songProps={{ isAlbum: true }}
      inLibrary={inLibrary}
      libraryLoading={isAddingAlbum || isRemovingAlbum}
      onToggleLibrary={() =>
        inLibrary ? removeAlbum(albumId) : addAlbum(albumId)
      }
      emptyLabel="songs"
      emptyDescription="This album doesn't contain any songs."
    />
  )
}

export default AlbumDetails
