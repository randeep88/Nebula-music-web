import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { backendAPI } from "../utils/backendAPI"
import AppToast from "../components/Toast"
import { useRouter } from "next/navigation"

const useMyPlaylist = (id?: string) => {
  const queryClient = useQueryClient()
  const { showToast } = AppToast()
  const router = useRouter()

  const { data: playlist, isPending: loadingPlaylist } = useQuery({
    queryKey: ["my-playlists", id],
    queryFn: async () => {
      const res = await backendAPI.get(`/playlist/get/${id}`, {})
      return res.data.data
    },
    enabled: !!id,
  })

  const {
    data: myPlaylists,
    isPending: loadingPlaylists,
    refetch: refetchPlaylists,
  } = useQuery({
    queryKey: ["my-playlists"],
    queryFn: async () => {
      const res = await backendAPI.get("/playlist/get", {})
      return res.data.data
    },
  })

  const { mutateAsync: updatePlaylist, isPending: updatingPlaylist } =
    useMutation({
      mutationFn: async ({
        playlistId,
        name,
        coverImage,
      }: {
        playlistId: string
        name: string
        coverImage: string
      }) => {
        const res = await backendAPI.patch(`/playlist/${playlistId}`, {
          name,
          coverImage,
        })

        return res.data.data
      },
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: ["my-playlists"],
        })

        showToast({
          message: "Changes saved",
          variant: "success",
        })
      },
      onError: (err) => {
        console.log(err)
        showToast({
          message: "Couldn’t save changes. Try again.",
          variant: "destructive",
        })
      },
    })

  const { mutate: deletePlaylist, isPending: deletingPlaylist } = useMutation({
    mutationFn: async ({ playlistId }: { playlistId: string }) => {
      console.log("playlistId", playlistId)
      const res = await backendAPI.delete("/playlist/delete", {
        data: {
          playlistId,
        },
      })
      return res.data.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-playlists"] })

      showToast({
        message: "Playlist deleted",
        variant: "success",
      })
      router.replace("/")
    },
    onError: (err) => {
      console.log(err)
      showToast({
        message: "Couldn’t delete playlist. Try again.",
        variant: "destructive",
      })
    },
  })

  const { mutate: createPlaylist, isPending: creatingPlaylist } = useMutation({
    mutationFn: async ({
      name,
      coverImage,
    }: {
      name: string
      coverImage: string
    }) => {
      const res = await backendAPI.post("/playlist/create", {
        name,
        coverImage,
      })
      return res.data.data
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["my-playlists"] })
      showToast({
        message: variables?.name
          ? `Created “${variables.name}”`
          : "Playlist created",
        variant: "success",
      })
    },
    onError: (err) => {
      console.log(err)
      showToast({
        message: "Couldn’t create playlist. Try again.",
        variant: "destructive",
      })
    },
  })

  const { mutate: addSong, isPending: addingSong } = useMutation({
    mutationFn: async ({
      playlistIds,
      songId,
    }: {
      playlistIds: string[]
      songId: string
    }) => {
      const res = await backendAPI.post("/playlist/add-song", {
        playlistIds,
        songId,
      })
      return res.data.data
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["my-playlists"] })
      const count = variables?.playlistIds?.length ?? 1
      showToast({
        message: `Song added to ${count} ${count === 1 ? "playlist" : "playlists"}`,
        variant: "success",
      })
    },
    onError: (err) => {
      console.log(err)
      showToast({
        message: "Couldn’t add song. Try again.",
        variant: "destructive",
      })
    },
  })

  const {
    mutate: removeSongFromPlaylist,
    isPending: removingSongFromPlaylist,
  } = useMutation({
    mutationFn: async ({
      playlistId,
      songId,
    }: {
      playlistId: string
      songId: string
    }) => {
      const res = await backendAPI.delete("/playlist/remove-song", {
        data: {
          playlistId,
          songId,
        },
      })
      return res.data.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-playlists"] })
      showToast({
        message: "Song removed from playlist",
        variant: "success",
      })
    },
    onError: (err) => {
      console.log(err)
      showToast({
        message: "Couldn’t remove song. Try again.",
        variant: "destructive",
      })
    },
  })

  return {
    myPlaylists,
    loadingPlaylists,
    refetchPlaylists,
    createPlaylist,
    creatingPlaylist,
    addSong,
    addingSong,
    removeSongFromPlaylist,
    removingSongFromPlaylist,
    playlist,
    loadingPlaylist,
    deletePlaylist,
    deletingPlaylist,
    updatePlaylist,
    updatingPlaylist,
  }
}

export default useMyPlaylist
