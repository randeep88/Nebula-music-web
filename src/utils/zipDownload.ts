import JSZip from "jszip"

type Track = {
  id: string
  name?: string
  artists?: { primary?: { name: string }[] }
}

const safeName = (value: string) =>
  value.replace(/[\\/:*?"<>|]/g, "_").trim() || "untitled"

const artistsOf = (t: Track) =>
  t.artists?.primary
    ?.map((a) => a.name)
    .filter(Boolean)
    .join(", ") ?? ""

const uniqueById = (tracks: Track[]) => {
  const seen = new Set<string>()
  return tracks.filter((t) => {
    const id = String(t?.id ?? "")
    if (!id || seen.has(id)) return false
    seen.add(id)
    return true
  })
}

export const downloadAsZip = async (
  zipName: string,
  tracks: Track[],
  getBlob: (id: string) => Promise<Blob | null>,
  onProgress?: (done: number, total: number) => void
) => {
  const unique = uniqueById(tracks)
  const zip = new JSZip()
  const folder = zip.folder(safeName(zipName))!

  let done = 0
  for (const track of unique) {
    const blob = await getBlob(String(track.id))
    if (blob) {
      const artists = artistsOf(track)
      const base = artists
        ? `${track.name} - ${artists}`
        : (track.name ?? String(track.id))
      const mp3Blob = new Blob([blob], { type: "audio/mpeg" })
      folder.file(`${safeName(base)}.mp3`, mp3Blob)
    }
    done += 1
    onProgress?.(done, unique.length)
  }

  const content = await zip.generateAsync({ type: "blob" })
  const url = URL.createObjectURL(content)
  const a = document.createElement("a")
  a.href = url
  a.download = `${safeName(zipName)}.zip`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
