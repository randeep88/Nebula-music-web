"use client"

import { Fragment, useState } from "react"
import { useRouter } from "next/navigation"
import { Menu } from "@/components/panelui/menu"
import { usePlayer } from "@/src/hooks/usePlayer"
import { useLibrary } from "@/src/hooks/useLibrary"
import { useDownload } from "@/src/hooks/useDownload"
import useMyPlaylist from "@/src/hooks/useMyPlaylist"
import { useNetworkStatus } from "@/src/hooks/useNetworkStatus"
import AppToast from "./Toast"
import { Icon } from "./Icon"
import ContextMenu from "./ContextMenu"
import PlaylistSubmenu from "./PlaylistSubmenu"
import CreateMyPlaylistDialog from "./CreateMyPlaylistDialog"
import ShareSubmenu from "./ShareSubmenu"

type SongOption = {
  icon?: React.ReactNode
  label: string
  disabled?: boolean
  danger?: boolean
  onPress?: () => void
  type?: "item" | "playlist-submenu" | "share-submenu"
}

type Props = {
  menuPosition: { x: number; y: number }
  sheetOpen: boolean
  setSheetOpen: (open: boolean) => void
  song: any
  subtitle?: string
  showAddButton?: boolean
  playlistId?: string
  showRemoveFromPlaylist?: boolean
  isAlbum?: boolean
  isArtist?: boolean
  trigger?: boolean | React.ReactNode
}

const SongOptionsSheet = ({
  sheetOpen,
  setSheetOpen,
  song,
  playlistId,
  showRemoveFromPlaylist = false,
  isAlbum = false,
  isArtist = false,
  menuPosition,
}: Props) => {
  const router = useRouter()
  const { showToast } = AppToast()
  const { isOffline } = useNetworkStatus()

  const { addToQueue, playNext } = usePlayer()
  const { removeSongFromPlaylist } = useMyPlaylist()
  const { addSong, removeSong, isInLibrary } = useLibrary()
  const { downloadSong, isDownloading } = useDownload()

  const primaryArtistId = song?.artists?.primary?.[0]?.id
  const albumId = song?.album?.id
  const downloadingNow = isDownloading(song?.id)
  const isSongInLibrary = isInLibrary("song", song?.id)

  const toggleLiked = () => {
    if (isSongInLibrary) removeSong(song.id)
    else addSong(song)
  }

  const queueGroup: SongOption[] = [
    {
      icon: (
        <Icon
          filled={false}
          name="playlist_play"
          className="text-muted-foreground"
          size={22}
        />
      ),
      label: "Play Next",
      onPress: () => {
        if (playNext(song)) {
          showToast({
            message: `${song?.name} will play next`,
            variant: "info",
          })
        }
      },
    },
    {
      icon: (
        <Icon
          filled={false}
          name="queue_music"
          className="text-muted-foreground"
          size={22}
        />
      ),
      label: "Add to Queue",
      onPress: () => {
        if (addToQueue(song)) {
          showToast({
            message: `${song?.name} added to queue`,
            variant: "success",
          })
        }
      },
    },
  ]

  const libraryGroup: SongOption[] = [
    ...(!isOffline
      ? [{ label: "Add to Playlist", type: "playlist-submenu" as const }]
      : []),
    {
      icon: isSongInLibrary ? (
        <Icon filled name="check_circle" size={22} className="text-primary" />
      ) : (
        <Icon name="add_circle" className="text-muted-foreground" size={22} />
      ),
      label: isSongInLibrary ? "Remove from Liked Songs" : "Add to Liked Songs",
      onPress: toggleLiked,
    },
    ...(!isOffline && showRemoveFromPlaylist
      ? [
          {
            icon: <Icon filled={false} name="playlist_remove" size={22} />,
            label: "Remove from Playlist",
            danger: true,
            onPress: () => {
              if (!playlistId) {
                showToast({
                  message: "Playlist ID is required",
                  variant: "destructive",
                })
                return
              }
              removeSongFromPlaylist({ playlistId, songId: song.id })
            },
          },
        ]
      : []),
  ]

  const utilityGroup: SongOption[] = !isOffline
    ? [
        {
          icon: (
            <Icon
              filled={false}
              className="text-muted-foreground"
              name="download"
              size={22}
            />
          ),
          label: downloadingNow ? "Downloading..." : "Download",
          disabled: downloadingNow,
          onPress: () => {
            if (!downloadingNow) downloadSong(song, true)
          },
        },
      ]
    : []

  const navGroup: SongOption[] = !isOffline
    ? [
        ...(!isArtist && primaryArtistId
          ? [
              {
                icon: (
                  <Icon
                    filled={false}
                    name="person"
                    className="text-muted-foreground"
                    size={22}
                  />
                ),
                label: "Go to Artist",
                onPress: () => router.push(`/artist/${primaryArtistId}`),
              },
            ]
          : []),
        ...(!isAlbum && albumId
          ? [
              {
                icon: (
                  <Icon
                    filled={false}
                    name="album"
                    className="text-muted-foreground"
                    size={22}
                  />
                ),
                label: "Go to Album",
                onPress: () => router.push(`/album/${albumId}`),
              },
            ]
          : []),
      ]
    : []

  const shareGroup: SongOption[] = !isOffline
    ? [{ label: "Share", type: "share-submenu" }]
    : []

  const groups = [
    queueGroup,
    libraryGroup,
    utilityGroup,
    navGroup,
    shareGroup,
  ].filter((g) => g.length > 0)

  const [openCreateDialog, setOpenCreateDialog] = useState(false)

  return (
    <>
      <ContextMenu
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        position={menuPosition}
      >
        {groups.map((group, groupIndex) => (
          <Fragment key={groupIndex}>
            {groupIndex > 0 && <Menu.Separator />}
            {group.map((option) => {
              if (option.type === "playlist-submenu") {
                return (
                  <PlaylistSubmenu
                    key={option.label}
                    song={song}
                    onCloseAll={() => setSheetOpen(false)}
                    onOpenCreatePlaylist={() => setOpenCreateDialog(true)}
                  />
                )
              }

              if (option.type === "share-submenu") {
                return (
                  <ShareSubmenu
                    key={option.label}
                    path={`/track/${song?.id}`}
                  />
                )
              }

              return (
                <Menu.Item
                  className="cursor-pointer rounded-[5]! hover:bg-white/10!"
                  key={option.label}
                  disabled={option.disabled}
                  variant={option.danger ? "destructive" : "default"}
                  onClick={() => option.onPress?.()}
                >
                  {option.icon}
                  {option.label}
                </Menu.Item>
              )
            })}
          </Fragment>
        ))}
      </ContextMenu>

      <CreateMyPlaylistDialog
        open={openCreateDialog}
        onOpenChange={setOpenCreateDialog}
      />
    </>
  )
}

export default SongOptionsSheet
