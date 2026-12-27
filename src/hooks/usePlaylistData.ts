import { useQuery, useQueryClient } from "@tanstack/react-query"
import { api } from "../utils/api"

const fetchPlaylistData = async (playlistId: string | number) => {
  const res = await api.get(`/playlists?id=${playlistId}`)
  return res.data.data
}

export const getPlaylistTracks = async (
  playlistId: string | number,
  queryClient: ReturnType<typeof useQueryClient>
) => {
  const playlist = await queryClient.fetchQuery({
    queryKey: ["playlists-details", playlistId],
    queryFn: () => fetchPlaylistData(playlistId),
    staleTime: 60 * 60 * 1000,
  })

  return playlist?._z ?? playlist?.songs ?? []
}

export const usePlaylistData = (
  playlistId: string | number,
  enabled = true
) => {
  return useQuery({
    queryKey: ["playlists-details", playlistId],
    queryFn: () => fetchPlaylistData(playlistId),
    staleTime: 60 * 60 * 1000,
    enabled: !!playlistId && enabled,
  })
}
