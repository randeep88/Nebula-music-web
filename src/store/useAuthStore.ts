import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface AuthStore {
  token: string | null;
  isTokenLoading: boolean;
  loadToken: () => Promise<void>;
  setToken: (token: string) => Promise<void>;
  clearToken: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      token: null,
      isTokenLoading: true,

      loadToken: async () => {
        const token =
          typeof window !== "undefined" ? localStorage.getItem("token") : null;
        set({ token, isTokenLoading: false });
      },

      setToken: async (token) => {
        if (typeof window !== "undefined") {
          localStorage.setItem("token", token);
        }
        set({ token });
      },

      clearToken: async () => {
        if (typeof window !== "undefined") {
          localStorage.removeItem("token");
        }
        set({ token: null });
      },
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ token: state.token }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.isTokenLoading = false;
        }
      },
    }
  )
);