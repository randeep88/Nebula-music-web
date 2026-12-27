import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../utils/api";

const fetchAlbumData = async (albumId: string | number) => {
  const res = await api.get(`/albums?id=${albumId}`);
  return res.data.data;
};

export const getAlbumTracks = async (
  albumId: string | number,
  queryClient: ReturnType<typeof useQueryClient>,
) => {
  const album = await queryClient.fetchQuery({
    queryKey: ["albums-details", albumId],
    queryFn: () => fetchAlbumData(albumId),
    staleTime: 60 * 60 * 1000,
  });

  return album?.songs ?? [];
};

export const useAlbumData = (albumId: string | number) => {
  return useQuery({
    queryKey: ["albums-details", albumId],
    queryFn: () => fetchAlbumData(albumId),
    staleTime: 60 * 60 * 1000,
    enabled: !!albumId,
  });
};
