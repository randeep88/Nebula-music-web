import { create } from "zustand"
import { persist } from "zustand/middleware"

export type ClickEntityType =
  "liked-songs" | "playlist" | "my-playlist" | "album" | "artist" | "song"

export type ClickStatItem = {
  key: string
  id: string
  type: ClickEntityType
  title: string
  image?: string
  clickCount: number
  lastClickedAt: number
  data?: any
}

export type RecordClickInput = {
  id: string | number
  type: ClickEntityType
  title: string
  image?: string
  data?: any
}

type ClickStatsState = {
  stats: Record<string, ClickStatItem>
  recordClick: (input: RecordClickInput) => void
  getTopShortcuts: (limit?: number) => ClickStatItem[]
  clearStats: () => void
}

export const getEntityImage = (item: any): string | undefined =>
  item?.image?.[2]?.url ??
  item?.image?.[1]?.url ??
  item?.image?.[0]?.url ??
  (typeof item?.image === "string" ? item.image : undefined) ??
  item?.coverImage ??
  item?.artwork ??
  item?.artworkUrl

export const usePlayStatsStore = create<ClickStatsState>()(
  persist(
    (set, get) => ({
      stats: {},

      recordClick: ({ id, type, title, image, data }) => {
        if (!id || !title) return
        const now = Date.now()
        const stringId = String(id)
        const key = `${type}:${stringId}`

        set((state) => {
          const existing = state.stats[key]
          return {
            stats: {
              ...state.stats,
              [key]: {
                ...existing,
                key,
                id: stringId,
                type,
                title,
                image: image || existing?.image,
                data: data ?? existing?.data,
                clickCount: (existing?.clickCount ?? 0) + 1,
                lastClickedAt: now,
              },
            },
          }
        })
      },

      getTopShortcuts: (limit = 8) => {
        const items = Object.values(get().stats)
        const now = Date.now()
        const DAY_MS = 24 * 60 * 60 * 1000

        return [...items]
          .sort((a, b) => {
            const ageDaysA = (now - a.lastClickedAt) / DAY_MS
            const ageDaysB = (now - b.lastClickedAt) / DAY_MS
            const scoreA = a.clickCount * 10 - ageDaysA * 1.5
            const scoreB = b.clickCount * 10 - ageDaysB * 1.5
            return scoreB - scoreA
          })
          .slice(0, limit)
      },

      clearStats: () => set({ stats: {} }),
    }),
    {
      name: "nebula-play-stats",
    }
  )
)
