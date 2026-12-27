import { create } from "zustand"
import { songToTrack, WebTrack } from "@/src/utils/songToTrack"
import { audioEngine } from "@/src/utils/audioEngine"
import { useProgressStore } from "@/src/store/useProgressStore"

export enum RepeatMode {
  Off = "off",
  All = "all",
  One = "one",
}

export type PlaybackContext = {
  type?:
    "artist" | "album" | "playlist" | "Album" | "Artist" | "Playlist" | string
  id?: string
  title: string
  image?: string
}

interface PlayerState {
  fullscreenLyricsOpen: boolean
  setFullscreenLyricsOpen: (open: boolean) => void
  playbackContext: PlaybackContext | null
  setPlaybackContext: (context: PlaybackContext | null) => void
  dominantColor: string
  queueOpen: boolean
  rightbarCollapse: boolean
  setRightbarCollapse: (value: boolean) => void
  setDominantColor: (value: any) => void
  setQueueOpen: (value: boolean) => void
  activeSourceId: string | null
  setActiveSourceId: (id: string | null) => void
  searchQuery: string
  setSearchQuery: (query: string) => void

  // Core State (No high-frequency position updates here!)
  queue: WebTrack[]
  activeIndex: number
  songsById: Record<string, any>
  playing: boolean
  buffering: boolean
  volume: number
  repeat: RepeatMode
  shuffle: boolean

  // Internal Loader
  _ensureEngine: () => void
  _loadAndPlay: (index: number, autoPlay?: boolean) => Promise<void>

  // Actions
  registerSongs: (songs: any[]) => void
  startQueue: (
    songs: any[],
    startSong: any,
    isShuffled?: boolean,
    autoPlay?: boolean
  ) => Promise<void>
  playSong: (song: any, songs?: any[]) => Promise<void>
  playInOrder: (songs: any[]) => Promise<void>
  playShuffled: (songs: any[]) => Promise<void>
  togglePlayPause: () => void
  play: () => void
  pause: () => void
  addToQueue: (song: any) => boolean
  playNext: (song: any) => boolean
  removeFromQueue: (index: number) => void
  moveInQueue: (fromIndex: number, toIndex: number) => void
  clearUpcoming: () => void
  clearQueue: () => void
  skipToIndex: (index: number) => Promise<void>
  next: () => Promise<void>
  previous: () => Promise<void>
  seekTo: (seconds: number) => void
  setVolume: (vol: number) => void
  shuffleUpcoming: () => void
  toggleShuffle: () => void
  cycleRepeat: () => void
}

const toEntries = (songs: any[]) =>
  songs.flatMap((song) => {
    const track = songToTrack(song)
    return track ? [{ id: String(song.id), song, track }] : []
  })

export const usePlayerStore = create<PlayerState>((set, get) => ({
  fullscreenLyricsOpen: false,
  setFullscreenLyricsOpen: (open) => set({ fullscreenLyricsOpen: open }),
  playbackContext: null as PlaybackContext | null,
  setPlaybackContext: (context) => set({ playbackContext: context }),
  dominantColor: "",
  setDominantColor: (value) => set({ dominantColor: value }),
  queueOpen: false,
  rightbarCollapse: true,
  setRightbarCollapse: (value) => set({ rightbarCollapse: value }),
  setQueueOpen: (value) => set({ queueOpen: value }),
  activeSourceId: "",
  setActiveSourceId: (id) => set({ activeSourceId: id }),
  searchQuery: "",
  setSearchQuery: (query) => set({ searchQuery: query }),

  queue: [],
  activeIndex: -1,
  songsById: {},
  playing: false,
  buffering: false,
  volume: 1,
  repeat: RepeatMode.Off,
  shuffle: false,

  _ensureEngine: () => {
    audioEngine.init(
      {
        onPlay: () => set({ playing: true }),
        onPause: () => set({ playing: false }),
        onBuffering: (buffering) => set({ buffering }),
        onDurationChange: (duration) =>
          useProgressStore.getState().setDuration(duration),
        onTimeUpdate: (position) =>
          useProgressStore.getState().setPosition(position),
        onEnded: () => {
          const { repeat, activeIndex, queue } = get()
          if (repeat === RepeatMode.One) {
            audioEngine.seek(0)
            audioEngine.play()
            return
          }
          if (activeIndex + 1 < queue.length) {
            get().skipToIndex(activeIndex + 1)
          } else if (repeat === RepeatMode.All && queue.length > 0) {
            get().skipToIndex(0)
          } else {
            set({ playing: false })
            useProgressStore.getState().setPosition(0)
          }
        },
        onNext: () => get().next(),
        onPrevious: () => get().previous(),
        onSeek: (sec) => get().seekTo(sec),
      },
      get().volume
    )
  },

  _loadAndPlay: async (index, autoPlay = true) => {
    const { queue, _ensureEngine } = get()
    const track = queue[index]
    if (!track) return

    _ensureEngine()
    set({ activeIndex: index })
    useProgressStore.getState().setPosition(0)

    audioEngine.load(track)
    if (autoPlay) {
      await audioEngine.play()
    }
  },

  registerSongs: (songs) =>
    set((state) => {
      const nextMap = { ...state.songsById }
      for (const s of songs) {
        if (s?.id != null) nextMap[String(s.id)] = s
      }
      return { songsById: nextMap }
    }),

  startQueue: async (songs, startSong, isShuffled = false, autoPlay = true) => {
    const entries = toEntries(songs)
    const index = entries.findIndex((e) => e.id === String(startSong.id))
    if (index === -1) return

    get().registerSongs(entries.map((e) => e.song))

    set({
      queue: entries.map((e) => e.track),
      shuffle: isShuffled,
    })

    await get()._loadAndPlay(index, autoPlay)
  },

  play: () => {
    const { queue, activeIndex, _ensureEngine } = get()
    if (queue.length === 0) return
    _ensureEngine()

    if (!audioEngine.hasSource() && activeIndex >= 0) {
      get()._loadAndPlay(activeIndex, true)
      return
    }
    audioEngine.play()
  },

  pause: () => audioEngine.pause(),

  togglePlayPause: () => {
    if (get().playing) get().pause()
    else get().play()
  },

  playSong: async (song, songs = [song]) => {
    const { queue, activeIndex, togglePlayPause, startQueue } = get()
    const activeItem = activeIndex >= 0 ? queue[activeIndex] : null
    const isActive =
      !!activeItem &&
      !!song?.id &&
      String(activeItem.mediaId) === String(song.id)

    if (isActive) {
      togglePlayPause()
      return
    }
    await startQueue(songs, song)
  },

  playInOrder: async (songs) => {
    const { queue, activeIndex, startQueue } = get()
    const mediaId =
      activeIndex >= 0 ? String(queue[activeIndex]?.mediaId) : undefined
    const startSong = songs.find((s) => String(s.id) === mediaId) ?? songs[0]
    if (startSong) await startQueue(songs, startSong, false)
  },

  playShuffled: async (songs) => {
    if (songs.length === 0) return
    const { shuffle, queue, activeIndex, playInOrder, startQueue } = get()
    const mediaId =
      activeIndex >= 0 ? String(queue[activeIndex]?.mediaId) : undefined
    const isListActive =
      !!mediaId && songs.some((s) => String(s.id) === mediaId)

    if (shuffle && isListActive) {
      await playInOrder(songs)
      return
    }

    const shuffled = [...songs].sort(() => Math.random() - 0.5)
    await startQueue(shuffled, shuffled[0], true)
  },

  addToQueue: (song) => {
    const track = songToTrack(song)
    if (!track) return false
    get().registerSongs([song])

    const { queue, activeIndex } = get()
    set({ queue: [...queue, track] })

    if (activeIndex === -1) {
      get()._loadAndPlay(0, false)
    }
    return true
  },

  playNext: (song) => {
    const track = songToTrack(song)
    if (!track) return false
    get().registerSongs([song])

    const { queue, activeIndex } = get()
    const nextQueue = [...queue]
    nextQueue.splice(activeIndex + 1, 0, track)
    set({ queue: nextQueue })

    if (activeIndex === -1) {
      get()._loadAndPlay(0, false)
    }
    return true
  },

  removeFromQueue: (index) => {
    const { queue, activeIndex, _loadAndPlay, clearQueue } = get()
    if (index < 0 || index >= queue.length) return

    if (queue.length === 1) {
      clearQueue()
      return
    }

    const nextQueue = queue.filter((_, i) => i !== index)

    if (index === activeIndex) {
      const nextIndex = Math.min(index, nextQueue.length - 1)
      set({ queue: nextQueue })
      _loadAndPlay(nextIndex, get().playing)
    } else if (index < activeIndex) {
      set({ queue: nextQueue, activeIndex: activeIndex - 1 })
    } else {
      set({ queue: nextQueue })
    }
  },

  moveInQueue: (fromIndex, toIndex) => {
    const { queue, activeIndex } = get()
    const total = queue.length
    if (
      fromIndex === toIndex ||
      fromIndex < 0 ||
      toIndex < 0 ||
      fromIndex >= total ||
      toIndex >= total
    ) {
      return
    }

    const nextQueue = [...queue]
    const [moved] = nextQueue.splice(fromIndex, 1)
    nextQueue.splice(toIndex, 0, moved)

    let nextActive = activeIndex
    if (activeIndex === fromIndex) nextActive = toIndex
    else if (fromIndex < activeIndex && toIndex >= activeIndex)
      nextActive = activeIndex - 1
    else if (fromIndex > activeIndex && toIndex <= activeIndex)
      nextActive = activeIndex + 1

    set({ queue: nextQueue, activeIndex: nextActive })
  },

  clearUpcoming: () => {
    const { queue, activeIndex } = get()
    if (activeIndex < 0) return
    set({ queue: queue.slice(0, activeIndex + 1) })
  },

  clearQueue: () => {
    audioEngine.reset()
    useProgressStore.getState().resetProgress()
    set({
      queue: [],
      activeIndex: -1,
      playing: false,
      buffering: false,
    })
  },

  skipToIndex: async (index) => {
    const { queue, _loadAndPlay } = get()
    if (index < 0 || index >= queue.length) return
    await _loadAndPlay(index, true)
  },

  next: async () => {
    const { activeIndex, queue, repeat, skipToIndex } = get()
    if (queue.length === 0) return

    if (activeIndex + 1 < queue.length) {
      await skipToIndex(activeIndex + 1)
    } else if (repeat === RepeatMode.All) {
      await skipToIndex(0)
    }
  },

  previous: async () => {
    const { activeIndex, queue, repeat, skipToIndex, seekTo } = get()
    if (queue.length === 0) return

    if (audioEngine.getCurrentTime() > 3) {
      seekTo(0)
      return
    }

    if (activeIndex - 1 >= 0) {
      await skipToIndex(activeIndex - 1)
    } else if (repeat === RepeatMode.All) {
      await skipToIndex(queue.length - 1)
    } else {
      seekTo(0)
    }
  },

  seekTo: (seconds) => {
    audioEngine.seek(seconds)
    useProgressStore.getState().setPosition(Math.max(0, seconds))
  },

  setVolume: (vol) => {
    const clamped = Math.max(0, Math.min(1, vol))
    audioEngine.setVolume(clamped)
    set({ volume: clamped })
  },

  shuffleUpcoming: () => {
    const { activeIndex, queue } = get()
    const upcoming = queue.slice(activeIndex + 1)
    if (upcoming.length < 2) return

    const shuffled = [...upcoming].sort(() => Math.random() - 0.5)
    set({ queue: [...queue.slice(0, activeIndex + 1), ...shuffled] })
  },

  toggleShuffle: () => {
    const { shuffle, shuffleUpcoming } = get()
    if (!shuffle) shuffleUpcoming()
    set({ shuffle: !shuffle })
  },

  cycleRepeat: () => {
    const { repeat } = get()
    const nextMode =
      repeat === RepeatMode.Off
        ? RepeatMode.All
        : repeat === RepeatMode.All
          ? RepeatMode.One
          : RepeatMode.Off
    set({ repeat: nextMode })
  },
}))
