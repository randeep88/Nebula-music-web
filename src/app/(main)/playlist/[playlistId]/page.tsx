"use client"

import { Spinner } from "@/components/panelui/spinner"
import DetailScreen from "@/src/components/DetailPage"
import { useLibrary } from "@/src/hooks/useLibrary"
import useMyPlaylist from "@/src/hooks/useMyPlaylist"
import { usePlaylistData } from "@/src/hooks/usePlaylistData"
import { getSongDetails } from "@/src/hooks/useSongData"
import { useQueries } from "@tanstack/react-query"
import { ExclamationMark } from "lucide-react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "panelui-web"

const PlaylistDetails = () => {
  const params = useParams<{ playlistId: string }>()
  const router = useRouter()

  const playlistId = params.playlistId

  const {
    myPlaylists,
    loadingPlaylists,
    playlist: customPlaylist,
    loadingPlaylist: isCustomPending,
  } = useMyPlaylist(playlistId)

  const isCustomPlaylist = myPlaylists?.some(
    (item: any) => String(item._id) === String(playlistId)
  )

  const {
    data: saavnPlaylist,
    isPending: isSaavnPending,
    isError: isSaavnError,
    error: saavnError,
  } = usePlaylistData(playlistId, !loadingPlaylists && !isCustomPlaylist)

  const {
    libraryItems,
    addPlaylist,
    removePlaylist,
    isAddingPlaylist,
    isRemovingPlaylist,
  } = useLibrary()

  const playlistDetails = isCustomPlaylist ? customPlaylist : saavnPlaylist

  const songIds: string[] = isCustomPlaylist
    ? (playlistDetails?.songs ?? [])
    : []

  const songQueries = useQueries({
    queries: songIds.map((songId) => ({
      queryKey: ["song-details", String(songId)],
      queryFn: () => getSongDetails(songId),
      staleTime: 60 * 60 * 1000,
    })),
  })

  const resolvedSongs = isCustomPlaylist
    ? songQueries.flatMap((query) => query.data ?? [])
    : (playlistDetails?.songs ?? [])

  const isSongsLoading =
    isCustomPlaylist && songQueries.some((query) => query.isPending)

  const isPending =
    loadingPlaylists || (isCustomPlaylist ? isCustomPending : isSaavnPending)

  if (isPending || isSongsLoading) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <Spinner variant="dots" className="size-8" color="white" />
      </div>
    )
  }

  if (!playlistDetails) {
    if (isSaavnError) {
      console.log("Playlist Error:", saavnError)
    }

    return (
      <div className="flex h-full w-full items-center justify-center">
        <div className="flex flex-col items-center justify-center gap-3">
          <ExclamationMark className="rounded-lg bg-white/10 p-2" size={50} />

          <h1 className="text-xl font-bold">Could not find this playlist</h1>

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
      entry.type === "playlist" &&
      entry.success &&
      String(entry.id) === String(playlistId)
  )

  return (
    <DetailScreen
      playlist={customPlaylist}
      id={playlistDetails.id ?? playlistDetails._id}
      type={isCustomPlaylist ? "my-playlist" : "Playlist"}
      artists={playlistDetails.artists ?? []}
      title={playlistDetails.name ?? "Playlist"}
      description={playlistDetails?.description}
      uri={playlistDetails.image?.[2]?.url ?? playlistDetails.coverImage}
      songs={resolvedSongs}
      inLibrary={inLibrary}
      songProps={{ showRemoveFromPlaylist: isCustomPlaylist ? true : false }}
      libraryLoading={isAddingPlaylist || isRemovingPlaylist}
      onToggleLibrary={() =>
        inLibrary ? removePlaylist(playlistId) : addPlaylist(playlistId)
      }
      emptyLabel="songs"
      emptyDescription="This playlist doesn't contain any songs."
    />
  )
}

export default PlaylistDetails
