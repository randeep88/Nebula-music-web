import { RecentItem, RecentType } from "@/src/store/useRecentStore"
import { getSongArtists, getSongImage, getSongTitle } from "./songUtils"

export type MediaType = "album" | "artist" | "playlist" | "my-playlist"

const unwrapRaw = (input: any): any => {
  let curr = input
  while (
    curr &&
    typeof curr === "object" &&
    curr.data &&
    !curr.downloadUrl &&
    !curr.artists &&
    !curr.songs
  ) {
    curr = curr.data
  }
  return curr
}

export const toRecentItem = (
  item: any,
  type?: MediaType | RecentType
): RecentItem | null => {
  if (!item) return null

  const raw = unwrapRaw(item)
  const id = String(raw?.id ?? raw?._id ?? item?.id ?? "").trim()
  if (!id || id === "undefined" || id === "null") return null

  const isMyPlaylist =
    type === "my-playlist" ||
    raw?.type === "my-playlist" ||
    Boolean(raw?._id && Array.isArray(raw?.songs))

  const looksLikeArtist =
    !raw?.downloadUrl &&
    !raw?.album &&
    (raw?.role !== undefined ||
      raw?.followerCount !== undefined ||
      raw?.fanCount !== undefined ||
      Array.isArray(raw?.topSongs) ||
      Array.isArray(raw?.topAlbums))

  const resolvedType: RecentType | undefined = isMyPlaylist
    ? "playlist"
    : (type ??
      (item?.type && item.type !== "song" ? item.type : undefined) ??
      raw?.type ??
      (looksLikeArtist ? "artist" : raw?.downloadUrl ? "song" : undefined))

  if (!resolvedType) return null

  const title = getSongTitle(raw) || item?.title || item?.name || "Unknown"

  const subtitle =
    resolvedType === "song" || resolvedType === "album"
      ? getSongArtists(raw)
      : resolvedType === "artist"
        ? "Artist"
        : "Playlist"

  const image =
    getSongImage(raw) ??
    (typeof item?.image === "string" ? item.image : undefined)

  return {
    id,
    type: resolvedType,
    title,
    name: title,
    subtitle,
    image,
    data: isMyPlaylist
      ? { ...raw, type: "my-playlist", id }
      : { ...raw, type: resolvedType },
  }
}

export const getMediaRoute = (type: MediaType, id: string | number) =>
  `/${type === "my-playlist" ? "playlist" : type}/${encodeURIComponent(String(id))}`
