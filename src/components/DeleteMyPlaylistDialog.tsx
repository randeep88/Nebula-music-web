"use client"

import { Button, Dialog } from "panelui-web"
import useMyPlaylist from "@/src/hooks/useMyPlaylist"

interface DeletePlaylistContentProps {
  onDone: () => void
  playlistName: string
  playlistId: string
}

const DeletePlaylistContent = ({
  onDone,
  playlistName,
  playlistId,
}: DeletePlaylistContentProps) => {
  const { deletePlaylist, deletingPlaylist } = useMyPlaylist()

  return (
    <>
      <Dialog.Header>
        <Dialog.Title>Delete &ldquo;{playlistName}&rdquo;</Dialog.Title>
        <Dialog.Description>
          Are you sure you want to delete this playlist?
        </Dialog.Description>
      </Dialog.Header>

      <Dialog.Footer>
        <Dialog.Close>
          <Button
            variant="secondary"
            className="hover:bg-transparent!"
            disabled={deletingPlaylist}
          >
            Cancel
          </Button>
        </Dialog.Close>

        <Button
          size="sm"
          loading={deletingPlaylist}
          disabled={deletingPlaylist}
          variant="destructive"
          onClick={() => {
            if (!playlistId) return
            deletePlaylist(
              { playlistId: playlistId },
              {
                onSuccess: () => onDone(),
              }
            )
          }}
        >
          {deletingPlaylist ? "Deleting..." : "Delete"}
        </Button>
      </Dialog.Footer>
    </>
  )
}

interface DeleteMyPlaylistDialogProps {
  playlistName: string
  playlistId: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

const DeleteMyPlaylistDialog = ({
  playlistName,
  playlistId,
  open,
  onOpenChange,
}: DeleteMyPlaylistDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <Dialog.Content>
        {open && (
          <DeletePlaylistContent
            onDone={() => onOpenChange(false)}
            playlistName={playlistName}
            playlistId={playlistId}
          />
        )}
      </Dialog.Content>
    </Dialog>
  )
}

export default DeleteMyPlaylistDialog
