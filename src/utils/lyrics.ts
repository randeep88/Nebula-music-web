export type Lyrics = {
  id: number
  trackName: string
  artistName: string
  albumName: string
  duration: number
  instrumental: boolean
  plainLyrics: string | null
  syncedLyrics: string | null
}

export type SyncedLyricLine = {
  time: number
  text: string
}

export const parseSyncedLyrics = (raw: string): SyncedLyricLine[] =>
  raw
    .split("\n")
    .flatMap((line) => {
      const stamps = [
        ...line.matchAll(/\[(\d{2}):(\d{2})(?:[.:](\d{2,3}))?\]/g),
      ]
      if (!stamps.length) return []

      const text = line
        .replace(/\[(\d{2}):(\d{2})(?:[.:](\d{2,3}))?\]/g, "")
        .trim()

      return stamps.map((match) => {
        const fraction = match[3] ?? "0"
        const ms =
          fraction.length === 2
            ? Number(fraction) / 100
            : Number(fraction) / 1000
        return {
          time: Number(match[1]) * 60 + Number(match[2]) + ms,
          text,
        }
      })
    })
    .sort((a, b) => a.time - b.time)

export const findActiveLine = (lines: SyncedLyricLine[], position: number) => {
  let low = 0
  let high = lines.length - 1
  let found = 0

  while (low <= high) {
    const mid = (low + high) >> 1
    if (lines[mid].time <= position) {
      found = mid
      low = mid + 1
    } else {
      high = mid - 1
    }
  }

  return found
}
