import { useQuery } from "@tanstack/react-query";
import { getFeaturedPlaylists } from "../services/homeFeed.service";
import { backendAPI } from "../utils/backendAPI";

export const useTrending = (language: string) =>
  useQuery({
    queryKey: ["trending", language],
    queryFn: async () => {
      const { data } = await backendAPI.get("/home/trending", {
        params: { language },
      });
      return Array.isArray(data?.songs) ? data.songs : [];
    },
  });

export const useFeaturedPlaylists = () => {
  return useQuery({
    queryKey: ["home", "featured-playlists"],
    queryFn: getFeaturedPlaylists,
    staleTime: 6 * 60 * 60 * 1000,
  });
};

export const useNewReleases = () =>
  useQuery({
    queryKey: ["home", "new-releases"],
    queryFn: async () => {
      const { data } = await backendAPI.get("/home/new-releases");
      return Array.isArray(data?.items) ? data.items : [];
    },
    staleTime: 6 * 60 * 60 * 1000,
  });

  