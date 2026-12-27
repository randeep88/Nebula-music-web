"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Menu } from "@/components/panelui/menu"
import { usePlayer } from "@/src/hooks/usePlayer"
import { useLibrary } from "@/src/hooks/useLibrary"
import useLastPlayedSong from "@/src/hooks/useLastPlayedSong"
import { useRecentStore } from "@/src/store/useRecentStore"
import { getSongId } from "@/src/utils/songUtils"
import AppToast from "./Toast"
import { Icon } from "./Icon"
import ContextMenu from "./ContextMenu"
import { Spinner } from "panelui-web"
import DeleteMyPlaylistDialog from "./DeleteMyPlaylistDialog"
import { useShare } from "../hooks/useShare"
import ShareSubmenu from "./ShareSubmenu"
import { useDownload } from "../hooks/useDownload"
import { Shuffle } from "lucide-react"
import {
  UniversalEntityInput,
  useUniversalPlay,
} from "../hooks/useUniversalPlay"
import DownloadConfirmDialog from "./DownloadConfirmDialog"

type MediaKind = "album" | "artist" | "playlist" | "song"

type Props = {
  isLoading?: boolean
  isPlayingFromIt?: boolean
  isMyPlaylist?: boolean
  menuPosition: { x: number; y: number }
  trigger?: boolean | React.ReactNode
  type: MediaKind
  item: any
  isLikedSongs?: boolean
  sheetOpen: boolean
  haveSongs: boolean
  isShuffle?: boolean
  setSheetOpen: (open: boolean) => void
  subtitle?: string
  resolveTracks?: () => Promise<any[]>
}

type Opt = {
  icon: React.ReactNode
  label: React.ReactNode
  disabled?: boolean
  danger?: boolean
  onPress: (item: any | null | undefined) => void
}

const MediaOptionsSheet = ({
  type,
  isLoading,
  haveSongs,
  isPlayingFromIt,
  isShuffle,
  isLikedSongs,
  item,
  isMyPlaylist,
  sheetOpen,
  setSheetOpen,
  resolveTracks,
  menuPosition,
}: Props) => {
  const router = useRouter()
  const { showToast } = AppToast()
  const [loading, setLoading] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  const {
    isInLibrary,
    addAlbum,
    removeAlbum,
    addArtist,
    removeArtist,
    addPlaylist,
    removePlaylist,
  } = useLibrary()

  const inLibrary = isInLibrary(type, item?.id)

  const [downloadDialogOpen, setDownloadDialogOpen] = useState(false)
  const [pendingSongs, setPendingSongs] = useState<any[]>([])
  const { downloadCollection } = useDownload()

  const sharePath = isMyPlaylist
    ? `/playlist/${item?.id}`
    : `/${type}/${item?.id}`

  const primaryArtistId =
    item?.primary_artists?.[0]?.id ?? item?.all_artists?.[0]?.id

  const playlistId = String(item?.id ?? item?._id ?? "")
  const playlistName = String(item?.name ?? item?.title ?? "")

  const {
    playEntity,
    shuffleEntity,
    queueEntity,
    playNextEntity,
    resolveEntityTracks,
  } = useUniversalPlay()

  const entityInput: UniversalEntityInput = {
    type: isLikedSongs ? "liked-songs" : isMyPlaylist ? "my-playlist" : type,
    id: isLikedSongs ? "liked-songs" : (item?.id ?? item?._id),
    title: item?.name ?? item?.title,
    item,
    resolveTracks,
  }

  const toggleLibrary = () => {
    const id = item?.id
    if (!id) return

    if (type === "album") {
      if (inLibrary) removeAlbum(id)
      else addAlbum(item)
    } else if (type === "artist") {
      if (inLibrary) removeArtist(id)
      else addArtist(item)
    } else if (type === "playlist") {
      if (inLibrary) removePlaylist(id)
      else addPlaylist(item)
    }
  }

  const isArtist = type === "artist"

  const options: Opt[] = [
    ...(haveSongs
      ? [
          {
            icon: (
              <Icon
                filled
                name={isPlayingFromIt ? "pause" : "play_arrow"}
                size={25}
                className="text-muted-foreground"
              />
            ),
            label: isArtist
              ? isPlayingFromIt
                ? "Pause"
                : "Play popular songs"
              : isPlayingFromIt
                ? "Pause"
                : "Play",
            disabled: loading,
            onPress: () => playEntity(entityInput),
          },
          {
            icon: (
              <Shuffle
                className={`${isShuffle ? "text-primary!" : "text-muted-foreground! hover:text-muted-foreground!"} ms-0.5 size-5`}
              />
            ),
            label: (
              <span className={isShuffle ? "text-primary" : "ms-1"}>
                {isArtist ? "Shuffle popular songs" : "Shuffle play"}
              </span>
            ),
            disabled: loading,
            onPress: () => shuffleEntity(entityInput),
          },
          {
            icon: (
              <Icon
                className="text-muted-foreground"
                filled
                name="queue_music"
                size={25}
              />
            ),
            label: "Add to queue",
            disabled: loading,
            onPress: () => queueEntity(entityInput),
          },
          {
            icon: (
              <Icon
                className="text-muted-foreground"
                filled
                name="playlist_play"
                size={25}
              />
            ),
            label: "Play next",
            disabled: loading,
            onPress: () => playNextEntity(entityInput),
          },

          ...(type !== "artist"
            ? [
                {
                  icon: (
                    <Icon
                      name="download"
                      className="text-muted-foreground"
                      size={25}
                    />
                  ),
                  label: "Download",
                  disabled: loading,
                  onPress: async () => {
                    try {
                      setLoading(true)
                      const songs = await resolveEntityTracks(entityInput)

                      if (!songs.length) {
                        showToast({
                          message: "No songs found",
                          variant: "destructive",
                        })
                        return
                      }

                      if (songs.length === 1) {
                        await downloadCollection(
                          item?.name ?? item?.title ?? "collection",
                          songs
                        )
                        return
                      }

                      setPendingSongs(songs)
                      setDownloadDialogOpen(true)
                    } catch (e) {
                      console.error("Failed to fetch songs:", e)
                      showToast({
                        message: "Failed to load songs",
                        variant: "destructive",
                      })
                    } finally {
                      setLoading(false)
                    }
                  },
                },
              ]
            : []),

          ...(!isMyPlaylist && !isLikedSongs
            ? [
                {
                  icon: inLibrary ? (
                    <Icon
                      filled
                      name="check_circle"
                      size={25}
                      className="text-primary"
                    />
                  ) : (
                    <Icon
                      className="text-muted-foreground"
                      name="add_circle"
                      size={25}
                    />
                  ),
                  label: inLibrary ? "Remove from Library" : "Add to Library",
                  onPress: toggleLibrary,
                },
              ]
            : []),
        ]
      : []),

    ...(isMyPlaylist
      ? [
          {
            icon: <Icon name="delete" size={25} />,
            label: "Delete Playlist",
            danger: true,
            onPress: () => setDeleteOpen(true),
          },
        ]
      : []),

    ...(type === "album" && primaryArtistId
      ? [
          {
            icon: <Icon name="artist" size={25} />,
            label: "Go to Artist",
            onPress: () => router.push(`/artist/${primaryArtistId}`),
          },
        ]
      : []),
  ]

  return (
    <>
      <ContextMenu
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        position={menuPosition}
      >
        {isLoading ? (
          <div className="flex h-50 w-full items-center justify-center">
            <Spinner variant="ring" size="lg" className="text-primary" />
          </div>
        ) : (
          <>
            {options.map((option, index) => (
              <Menu.Item
                key={index}
                disabled={option.disabled}
                variant={option.danger ? "destructive" : "default"}
                onClick={() => option.onPress(item)}
              >
                {option.icon}
                {option.label}
              </Menu.Item>
            ))}

            {haveSongs && !isMyPlaylist && !isLikedSongs && (
              <ShareSubmenu path={sharePath} />
            )}

            {!haveSongs && !isMyPlaylist && (
              <Menu.Item disabled>
                <Icon name="music_off" size={25} />
                <span>No songs found</span>
              </Menu.Item>
            )}
          </>
        )}
      </ContextMenu>

      {isMyPlaylist && (
        <DeleteMyPlaylistDialog
          open={deleteOpen}
          onOpenChange={setDeleteOpen}
          playlistName={playlistName}
          playlistId={playlistId}
        />
      )}

      <DownloadConfirmDialog
        open={downloadDialogOpen}
        onOpenChange={setDownloadDialogOpen}
        songsCount={pendingSongs.length}
        onConfirm={async () => {
          try {
            await downloadCollection(
              item?.name ?? item?.title ?? "collection",
              pendingSongs
            )
          } catch (e) {
            console.error("Download failed:", e)
            showToast({
              message: "Download failed",
              variant: "destructive",
            })
          } finally {
            setPendingSongs([])
          }
        }}
      />
    </>
  )
}

export default MediaOptionsSheet
