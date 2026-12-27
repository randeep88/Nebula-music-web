import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect } from "react";
import { backendAPI } from "@/src/utils/backendAPI";
import { useAuthStore } from "@/src/store/useAuthStore";
import { usePlayerStore } from "@/src/store/usePlayerStore";
import { useNetworkStatus } from "./useNetworkStatus";

const useUser = () => {
  const { isOffline } = useNetworkStatus();
  const queryClient = useQueryClient();

  const token = useAuthStore((s) => s.token);
  const isTokenLoading = useAuthStore((s) => s.isTokenLoading);
  const setToken = useAuthStore((s) => s.setToken);
  const clearToken = useAuthStore((s) => s.clearToken);

  const {
    data: user,
    isPending: isUserPending,
    isError,
    error,
    isFetching,
    refetch: refetchUser,
  } = useQuery({
    queryKey: ["user", token],
    queryFn: async () => {
      const res = await backendAPI.get("/auth/me", {
        timeout: 8000,
      });
      return res.data;
    },
    enabled: !!token && !isOffline,
    retry: 1,
    retryDelay: 500,
    staleTime: Infinity,
  });

  const login = useCallback(
    async (newToken: string, userData?: any) => {
      if (userData) queryClient.setQueryData(["user", newToken], userData);
      await setToken(newToken);
    },
    [queryClient, setToken],
  );

  const logout = useCallback(async () => {
    usePlayerStore.getState().clearQueue();
    await clearToken();
    queryClient.removeQueries();
  }, [queryClient, clearToken]);

  useEffect(() => {
    if (token && isError && (error as any)?.response?.status === 401) {
      logout();
    }
  }, [token, isError, error, logout]);

  const isAuthenticated = !!token;

  const isLoading = isTokenLoading || (!!token && isUserPending && !isOffline);

  return {
    user,
    isLoading,
    isFetching,
    isAuthenticated,
    refetchUser,
    token,
    login,
    logout,
  };
};

export default useUser;