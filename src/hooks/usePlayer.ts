import { usePlayerStore } from "@/src/store/usePlayerStore"

export const usePlayer = () => {
  const queue = usePlayerStore((s) => s.queue)
  const activeIndex = usePlayerStore((s) => s.activeIndex)
  const songsById = usePlayerStore((s) => s.songsById)
  const playing = usePlayerStore((s) => s.playing)
  const buffering = usePlayerStore((s) => s.buffering)
  const volume = usePlayerStore((s) => s.volume)
  const shuffle = usePlayerStore((s) => s.shuffle)
  const repeat = usePlayerStore((s) => s.repeat)

  const playSong = usePlayerStore((s) => s.playSong)
  const playShuffled = usePlayerStore((s) => s.playShuffled)
  const togglePlayPause = usePlayerStore((s) => s.togglePlayPause)
  const addToQueue = usePlayerStore((s) => s.addToQueue)
  const playNext = usePlayerStore((s) => s.playNext)
  const removeFromQueue = usePlayerStore((s) => s.removeFromQueue)
  const moveInQueue = usePlayerStore((s) => s.moveInQueue)
  const clearUpcoming = usePlayerStore((s) => s.clearUpcoming)
  const clearQueue = usePlayerStore((s) => s.clearQueue)
  const skipToIndex = usePlayerStore((s) => s.skipToIndex)
  const next = usePlayerStore((s) => s.next)
  const previous = usePlayerStore((s) => s.previous)
  const seekTo = usePlayerStore((s) => s.seekTo)
  const setVolume = usePlayerStore((s) => s.setVolume)
  const toggleShuffle = usePlayerStore((s) => s.toggleShuffle)
  const cycleRepeat = usePlayerStore((s) => s.cycleRepeat)

  const activeItem = activeIndex >= 0 ? (queue[activeIndex] ?? null) : null
  const mediaId = activeItem?.mediaId ? String(activeItem.mediaId) : undefined
  const currentSong = mediaId ? (songsById[mediaId] ?? null) : null

  const isActive = (song: any) =>
    !!activeItem && !!song?.id && mediaId === String(song.id)

  const isSongPlaying = (song: any) => isActive(song) && playing

  return {
    activeItem,
    currentSong,
    activeIndex,
    playing,
    buffering,
    volume,
    queue,
    shuffle,
    repeat,
    isSongPlaying,
    playSong,
    playShuffled,
    togglePlayPause,
    addToQueue,
    playNext,
    removeFromQueue,
    moveInQueue,
    clearUpcoming,
    clearQueue,
    skipToIndex,
    next,
    previous,
    seekTo,
    setVolume,
    toggleShuffle,
    cycleRepeat,
  }
}
