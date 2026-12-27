import type { PlaybackContext } from "@/src/store/usePlayerStore"

export const isPlayingFromContext = ({
  playbackContext,
  itemType,
  itemId,
  currentSongId,
  isSongItem = false,
}: {
  playbackContext: PlaybackContext | null
  itemType?: string
  itemId?: string | number
  currentSongId?: string | number | null
  isSongItem?: boolean
}) => {
  if (!currentSongId || itemId == null) return false

  if (isSongItem) {
    return (
      String(itemId) === String(currentSongId) &&
      (!playbackContext?.id || playbackContext.type === "song")
    )
  }

  if (!playbackContext?.id) return false

  const isSameId = String(playbackContext.id) === String(itemId)
  if (!isSameId) return false

  const normCtxType =
    playbackContext.type?.toLowerCase() === "my-playlist"
      ? "playlist"
      : playbackContext.type?.toLowerCase()
  const normItemType =
    itemType?.toLowerCase() === "my-playlist"
      ? "playlist"
      : itemType?.toLowerCase()

  return !normCtxType || !normItemType || normCtxType === normItemType
}
