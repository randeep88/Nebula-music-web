"use client"

import { useCallback, useMemo } from "react"
import { useQueryClient } from "@tanstack/react-query"
import {
  usePlayerStore,
  type PlaybackContext,
} from "@/src/store/usePlayerStore"
import { useRecentStore } from "@/src/store/useRecentStore"
import {
  getEntityImage,
  usePlayStatsStore,
  type ClickEntityType,
} from "@/src/store/usePlayStatsStore"
import useLastPlayedSong from "@/src/hooks/useLastPlayedSong"
import { useLibrary } from "@/src/hooks/useLibrary"
import { getPlaylistTracks } from "@/src/hooks/usePlaylistData"
import { getAlbumTracks } from "@/src/hooks/useAlbumData"
import { getArtistTracks } from "@/src/hooks/useArtistData"
import { getSongDetails } from "@/src/hooks/useSongData"
import { getSongId, toSongRecent } from "@/src/utils/songUtils"
import { toRecentItem } from "@/src/utils/toRecentItem"
import AppToast from "@/src/components/Toast"

export type UniversalMediaType =
  "song" | "album" | "artist" | "playlist" | "my-playlist" | "liked-songs"

export type UniversalEntityInput = {
  type: UniversalMediaType
  id?: string | number
  title?: string
  image?: string
  item?: any
  tracks?: any[]
  startSong?: any
  shuffle?: boolean
  resolveTracks?: () => Promise<any[]> | any[]
  recordStat?: boolean
}

const normalizeContextType = (type?: string): string => {
  const t = String(type ?? "").toLowerCase()
  return t === "my-playlist" ? "playlist" : t
}

export const matchPlaybackSource = ({
  playbackContext,
  type,
  id,
  currentSongId,
}: {
  playbackContext: PlaybackContext | null
  type: UniversalMediaType | string
  id?: string | number
  currentSongId?: string | number | null
}) => {
  if (!currentSongId || id == null) return false

  const normType = String(type).toLowerCase()

  if (normType === "song") {
    return (
      String(id) === String(currentSongId) &&
      (!playbackContext?.id || playbackContext.type === "song")
    )
  }

  if (!playbackContext?.id) return false
  if (String(playbackContext.id) !== String(id)) return false

  const ctxType = normalizeContextType(playbackContext.type)
  const targetType = normalizeContextType(normType)

  return !ctxType || !targetType || ctxType === targetType
}

export const useUniversalPlay = () => {
  const queryClient = useQueryClient()
  const { showToast } = AppToast()
  const { updateLastPlayedSong } = useLastPlayedSong()
  const { libraryItems } = useLibrary()

  const playing = usePlayerStore((s) => s.playing)
  const shuffle = usePlayerStore((s) => s.shuffle)
  const playbackContext = usePlayerStore((s) => s.playbackContext)
  const currentSongId = usePlayerStore(
    (s) => s.queue[s.activeIndex]?.mediaId ?? null
  )

  const likedSongs = useMemo(
    () =>
      (libraryItems ?? [])
        .filter((entry: any) => entry.type === "song" && entry.success)
        .map((entry: any) => entry.data?.[0])
        .filter(Boolean)
        .reverse(),
    [libraryItems]
  )

  // 1. My-Playlist ke song IDs se full song objects resolve karna
  const resolveMyPlaylistTracks = useCallback(
    async (item: any) => {
      const rawSongs: any[] = item?.songs ?? item?.data?.songs ?? []
      if (!rawSongs.length) return []

      // Agar songs array mein pehle se full song objects hain (downloadUrl ke saath)
      if (typeof rawSongs[0] === "object" && rawSongs[0]?.downloadUrl) {
        return rawSongs.filter((s) => s?.id)
      }

      const songIds = rawSongs
        .map((entry) =>
          typeof entry === "string" || typeof entry === "number"
            ? String(entry)
            : String(entry?.id ?? entry?._id ?? "")
        )
        .filter(Boolean)

      if (!songIds.length) return []

      const results = await Promise.all(
        songIds.map((songId) =>
          queryClient.fetchQuery({
            queryKey: ["song-details", songId],
            queryFn: () => getSongDetails(songId),
            staleTime: 60 * 60 * 1000,
          })
        )
      )

      return results.flatMap((res) =>
        Array.isArray(res) ? res : res ? [res] : []
      )
    },
    [queryClient]
  )

  // 2. Universal Track Resolver (har type ke liye ek hi function)
  const resolveEntityTracks = useCallback(
    async (input: UniversalEntityInput): Promise<any[]> => {
      if (input.tracks?.length) {
        return input.tracks.filter((t: any) => t?.id)
      }

      if (input.resolveTracks) {
        const list = await input.resolveTracks()
        return (list ?? []).filter((t: any) => t?.id)
      }

      const raw = input.item
      const entityId = String(input.id ?? raw?.id ?? raw?._id ?? "")

      if (input.type === "song") {
        const songObj = raw?.data ?? raw
        return songObj?.id ? [songObj] : []
      }

      if (input.type === "liked-songs") {
        return likedSongs
      }

      if (input.type === "my-playlist") {
        return (await resolveMyPlaylistTracks(raw)).filter((t: any) => t?.id)
      }

      if (!entityId) return []

      let fetched: any[] = []
      if (input.type === "playlist") {
        fetched = await getPlaylistTracks(entityId, queryClient)
      } else if (input.type === "album") {
        fetched = await getAlbumTracks(entityId, queryClient)
      } else if (input.type === "artist") {
        fetched = await getArtistTracks(entityId, queryClient)
      }

      return (fetched ?? []).filter((t: any) => t?.id)
    },
    [likedSongs, queryClient, resolveMyPlaylistTracks]
  )

  // 3. Universal Play / Toggle Play-Pause
  const playEntity = useCallback(
    async (input: UniversalEntityInput) => {
      const store = usePlayerStore.getState()
      const addRecent = useRecentStore.getState().addRecent
      const recordClick = usePlayStatsStore.getState().recordClick

      const raw = input.item
      const entityId =
        input.type === "liked-songs"
          ? "liked-songs"
          : String(input.id ?? raw?.id ?? raw?._id ?? "")

      const entityTitle =
        input.type === "liked-songs"
          ? "Liked Songs"
          : (input.title ?? raw?.name ?? raw?.title ?? "Unknown")

      const entityImage = input.image ?? getEntityImage(raw?.data ?? raw)

      if (input.recordStat !== false && entityId) {
        recordClick({
          id: entityId,
          type: input.type as ClickEntityType,
          title: entityTitle,
          image: entityImage,
          data:
            input.type === "song" || input.type === "my-playlist"
              ? (raw?.data ?? raw)
              : undefined,
        })
      }

      const isSameSource = matchPlaybackSource({
        playbackContext: store.playbackContext,
        type: input.type,
        id: entityId,
        currentSongId: store.queue[store.activeIndex]?.mediaId ?? null,
      })

      if (isSameSource && !input.startSong && !input.shuffle) {
        store.togglePlayPause()
        return
      }

      try {
        if (input.type === "song") {
          const songObj = raw?.data ?? raw
          if (!songObj?.id) return

          const queueList =
            input.tracks && input.tracks.length > 0 ? input.tracks : [songObj]

          store.setPlaybackContext(null)
          await store.playSong(songObj, queueList)
          updateLastPlayedSong(getSongId(songObj))
          addRecent(toSongRecent(songObj))
          return
        }

        const list = await resolveEntityTracks(input)
        if (!list.length) {
          showToast({ message: "No songs found", variant: "destructive" })
          return
        }

        store.setPlaybackContext({
          type: input.type === "my-playlist" ? "playlist" : input.type,
          id: entityId,
          title: entityTitle,
          image: entityImage,
        })

        if (input.shuffle) {
          await store.playShuffled(list)
          const firstMediaId =
            usePlayerStore.getState().queue[0]?.mediaId ?? list[0]
          updateLastPlayedSong(getSongId(firstMediaId))
        } else {
          const targetSong = input.startSong ?? list[0]
          await store.playSong(targetSong, list)
          updateLastPlayedSong(getSongId(targetSong))
        }

        if (input.type !== "liked-songs" && raw) {
          const recentKind =
            input.type === "my-playlist" ? "playlist" : input.type
          addRecent(toRecentItem(raw?.data ?? raw, recentKind))
        }
      } catch (err) {
        console.error("playEntity error:", err)
        showToast({ message: "Songs not loaded", variant: "destructive" })
      }
    },
    [resolveEntityTracks, showToast, updateLastPlayedSong]
  )

  // 4. Universal Shuffle Play
  const shuffleEntity = useCallback(
    (input: Omit<UniversalEntityInput, "shuffle">) =>
      playEntity({ ...input, shuffle: true }),
    [playEntity]
  )

  // 5. Universal Add to Queue
  const queueEntity = useCallback(
    async (input: UniversalEntityInput) => {
      try {
        const list = await resolveEntityTracks(input)
        if (!list.length) {
          showToast({ message: "No songs found", variant: "destructive" })
          return
        }

        const { addToQueue } = usePlayerStore.getState()
        list.forEach((song) => addToQueue(song))

        showToast({
          message: `${list.length} ${list.length === 1 ? "song" : "songs"} added to queue`,
          variant: "success",
        })
      } catch (err) {
        console.error("queueEntity error:", err)
        showToast({ message: "Songs not loaded", variant: "destructive" })
      }
    },
    [resolveEntityTracks, showToast]
  )

  // 6. Universal Play Next
  const playNextEntity = useCallback(
    async (input: UniversalEntityInput) => {
      try {
        const list = await resolveEntityTracks(input)
        if (!list.length) {
          showToast({ message: "No songs found", variant: "destructive" })
          return
        }

        const { playNext } = usePlayerStore.getState()
        ;[...list].reverse().forEach((song) => playNext(song))

        showToast({ message: "Added to play next", variant: "info" })
      } catch (err) {
        console.error("playNextEntity error:", err)
        showToast({ message: "Songs not loaded", variant: "destructive" })
      }
    },
    [resolveEntityTracks, showToast]
  )

  // 7. Universal Playback State (Green highlight + Pause icon check)
  const getEntityPlaybackState = useCallback(
    (type: UniversalMediaType | string, id?: string | number) => {
      const isCurrentSource = matchPlaybackSource({
        playbackContext,
        type,
        id,
        currentSongId,
      })

      return {
        isCurrentSource,
        isPlayingFromIt: isCurrentSource && playing,
        isShuffledFromIt: isCurrentSource && shuffle,
      }
    },
    [playbackContext, currentSongId, playing, shuffle]
  )

  return {
    playEntity,
    shuffleEntity,
    queueEntity,
    playNextEntity,
    resolveEntityTracks,
    getEntityPlaybackState,
    likedSongs,
  }
}
