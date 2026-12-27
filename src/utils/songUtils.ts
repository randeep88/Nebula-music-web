import { RecentItem } from "@/src/store/useRecentStore"

export const getSongId = (song: any): string =>
  String(song?.id ?? song?._id ?? song?.mediaId ?? "")

export const getSongTitle = (song: any): string =>
  song?.name ?? song?.title ?? ""

export const getSongArtists = (song: any): string => {
  const primary =
    song?.artists?.primary ?? song?.all_artists ?? song?.primary_artists
  if (Array.isArray(primary) && primary.length > 0) {
    return primary
      .map((a: any) => a?.name)
      .filter(Boolean)
      .join(", ")
  }
  if (typeof song?.primaryArtists === "string" && song.primaryArtists) {
    return song.primaryArtists
  }
  if (typeof song?.artist === "string" && song.artist) {
    return song.artist
  }
  return "Unknown artist"
}

export const getSongImage = (song: any): string | undefined => {
  if (!song) return undefined
  if (typeof song.image === "string") return song.image
  if (typeof song.coverImage === "string") return song.coverImage
  if (typeof song.artwork === "string") return song.artwork
  if (Array.isArray(song.image)) {
    return song.image[2]?.url ?? song.image[1]?.url ?? song.image[0]?.url
  }
  return undefined
}

export const getSongStreamUrl = (song: any): string | undefined => {
  const list: any[] = song?.downloadUrl ?? []
  return (
    list.find((d) => d?.quality === "320kbps")?.url ??
    list[list.length - 1]?.url
  )
}

export const toTrack = (song: any) => ({
  id: getSongId(song),
  url: getSongStreamUrl(song),
  title: getSongTitle(song),
  artist: getSongArtists(song),
  artwork: getSongImage(song),
})

export const toSongRecent = (song: any): RecentItem => ({
  id: getSongId(song),
  type: "song",
  name: getSongTitle(song),
  title: getSongTitle(song),
  subtitle: getSongArtists(song),
  image: getSongImage(song),
  data: song,
})
