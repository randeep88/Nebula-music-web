import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { backendAPI } from "../utils/backendAPI"
import { usePlayerStore } from "../store/usePlayerStore"
import { useAuthStore } from "../store/useAuthStore"
import { api } from "../utils/api"

const unwrap = (body: any) => {
  const raw = body?.data ?? body
  return Array.isArray(raw) ? raw[0] : raw
}

const useLastPlayedSong = () => {
  const token = useAuthStore((s) => s.token)
  const queryClient = useQueryClient()
  const registerSongs = usePlayerStore((s) => s.registerSongs)

  const {
    data: lastPlayedSong,
    isPending: loadingLastPlayed,
    refetch: refetchLastPlayedSong,
  } = useQuery({
    queryKey: ["lastPlayedSong", token],
    queryFn: async () => {
      const { data: lastBody } = await backendAPI.get("/library/lastplayed")
      const songId = unwrap(lastBody)?.songId
      if (!songId) return null

      const { data: songBody } = await api.get(`/songs/${songId}`)
      const song = unwrap(songBody)
      if (!song?.id) return null

      registerSongs([song])
      return song
    },
    enabled: !!token,
  })

  const lastPlayedSongId = lastPlayedSong?.id
    ? String(lastPlayedSong.id)
    : undefined

  const { mutate: updateLastPlayedSong, isPending: updatingLastPlayedSong } =
    useMutation({
      mutationFn: async (songId: string) => {
        const res = await backendAPI.patch("/library/lastplayed/update", {
          songId,
        })
        return res.data
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["lastPlayedSong", token] })
      },
    })

  return {
    lastPlayedSong: lastPlayedSong ?? null,
    lastPlayedSongId,
    loadingLastPlayed,
    updateLastPlayedSong,
    updatingLastPlayedSong,
    refetchLastPlayedSong,
  }
}

export default useLastPlayedSong
