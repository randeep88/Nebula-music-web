"use client"

import { useMemo, useState } from "react"
import { ListMusic, Loader2, Plus, Search } from "lucide-react"
import { Button } from "panelui-web"
import { Menu } from "@/components/panelui/menu"
import useMyPlaylist from "@/src/hooks/useMyPlaylist"
import { Icon } from "./Icon"

type Props = {
  song: any
  onCloseAll: () => void
  onOpenCreatePlaylist: () => void
}

const playlistIdOf = (playlist: any) => String(playlist?._id ?? playlist?.id)

const hasSong = (playlist: any, songId?: string) =>
  !!songId &&
  (playlist?.songs ?? []).some(
    (s: any) => String(s?.id ?? s?.songId ?? s?._id ?? s) === String(songId)
  )

const PlaylistSubmenu = ({ song, onCloseAll, onOpenCreatePlaylist }: Props) => {
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState<string[]>([])
  const [toRemove, setToRemove] = useState<string[]>([])

  const {
    myPlaylists,
    addSong,
    removeSongFromPlaylist,
    addingSong,
    loadingPlaylists,
  } = useMyPlaylist()

  const playlists: any[] = myPlaylists ?? []
  const changeCount = selected.length + toRemove.length

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return playlists
    return playlists.filter((p) => (p?.name ?? "").toLowerCase().includes(q))
  }, [playlists, query])

  const toggle = (id: string) =>
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )

  const toggleRemove = (id: string) =>
    setToRemove((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )

  const handleDone = () => {
    if (changeCount === 0 || !song?.id) return
    if (selected.length > 0) {
      addSong({ playlistIds: selected, songId: song.id })
    }
    toRemove.forEach((playlistId) => {
      removeSongFromPlaylist({ playlistId, songId: song.id })
    })
    setSelected([])
    setToRemove([])
    setQuery("")
    onCloseAll()
  }

  return (
    <Menu.Sub>
      <Menu.SubTrigger>
        <Icon
          filled={false}
          name="playlist_add"
          className="text-muted-foreground"
          size={22}
        />
        Add to Playlist
      </Menu.SubTrigger>
      <Menu.SubContent
        className="w-75 **:cursor-pointer"
        style={{ borderRadius: 8, backgroundColor: "#262626", border: 0 }}
      >
        <div className="flex items-center gap-2 rounded-sm bg-white/10 px-2.5 py-2">
          <Search className="size-4 shrink-0 text-muted-foreground" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Escape") e.stopPropagation()
            }}
            onClick={(e) => e.stopPropagation()}
            placeholder="Find a playlist"
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
        </div>

        <Menu.Item onClick={onOpenCreatePlaylist} className="mt-1!">
          <Plus className="size-5" />
          New Playlist
        </Menu.Item>

        <Menu.Separator />

        <div className="flex max-h-60 flex-col overflow-y-auto">
          {loadingPlaylists ? (
            <div className="flex h-24 items-center justify-center">
              <Loader2 className="size-5 animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="px-2 py-4 text-center text-xs text-muted-foreground">
              {query ? "No matching playlists" : "No playlists yet"}
            </div>
          ) : (
            filtered.map((item, index) => {
              const id = playlistIdOf(item) ?? String(index)
              const added = hasSong(item, song?.id)
              const markedRemove = toRemove.includes(id)
              const isSelected = added ? !markedRemove : selected.includes(id)

              return (
                <Menu.CheckboxItem
                  key={id}
                  checked={isSelected}
                  className="rounded-[5]! hover:bg-white/5!"
                  onCheckedChange={() =>
                    added ? toggleRemove(id) : toggle(id)
                  }
                >
                  <div className="flex size-7 shrink-0 items-center justify-center overflow-hidden rounded">
                    {item?.coverImage ? (
                      <img
                        src={item.coverImage}
                        alt={item?.name ?? "Playlist"}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ListMusic className="size-5 text-muted-foreground" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate">{item?.name}</p>
                    {(added || markedRemove) && (
                      <p
                        className={`truncate text-[10px] ${
                          markedRemove ? "text-destructive" : "text-primary"
                        }`}
                      >
                        {markedRemove ? "Will remove" : "Added"}
                      </p>
                    )}
                  </div>
                </Menu.CheckboxItem>
              )
            })
          )}
        </div>

        {changeCount > 0 && (
          <div className="mt-1.5 border-t pt-1.5">
            <Button
              type="button"
              size="sm"
              disabled={addingSong}
              onClick={handleDone}
              className="w-full rounded-[5]!"
            >
              Save changes ({changeCount})
            </Button>
          </div>
        )}
      </Menu.SubContent>
    </Menu.Sub>
  )
}

export default PlaylistSubmenu
