import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../utils/api";

export const fetchArtistData = async (artistId: string | number) => {
  const res = await api.get(`/artists/${artistId}`);
  return res.data.data;
};

export const getArtistTracks = async (
  artistId: string | number,
  queryClient: ReturnType<typeof useQueryClient>,
) => {
  const artist = await queryClient.fetchQuery({
    queryKey: ["artists-details", artistId],
    queryFn: () => fetchArtistData(artistId),
    staleTime: 60 * 60 * 1000,
  });

  return artist?.topSongs ?? [];
};

export const useArtistData = (artistId: string | number) => {
  return useQuery({
    queryKey: ["artists-details", artistId],
    queryFn: () => fetchArtistData(artistId),
    staleTime: 60 * 60 * 1000,
    enabled: !!artistId,
  });
};
