"use client"

import { Button, Dialog } from "panelui-web"
import { useDownloadQuality } from "@/src/hooks/useDownloadQuality"

type DownloadConfirmDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  songsCount: number
  onConfirm: () => void
  downloading?: boolean
}

const qualityLabels: Record<string, string> = {
  "48kbps": "Low (48kbps)",
  "96kbps": "Medium (96kbps)",
  "160kbps": "High (160kbps)",
  "320kbps": "Ultra (320kbps)",
}

const DownloadConfirmDialog = ({
  open,
  onOpenChange,
  songsCount,
  onConfirm,
  downloading = false,
}: DownloadConfirmDialogProps) => {
  const { quality } = useDownloadQuality()

  const handleConfirm = () => {
    onConfirm()
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <Dialog.Content className="max-w-md">
        <Dialog.Header>
          <Dialog.Title className="flex items-center gap-2">
            Download {songsCount === 1 ? "Song" : "Songs"}
          </Dialog.Title>
          <Dialog.Description className="pt-1 text-sm text-neutral-300">
            <span className="font-semibold text-white">{songsCount}</span>{" "}
            {songsCount === 1 ? "song" : "songs"} will be downloaded in{" "}
            <span className="inline-flex items-center rounded bg-primary/15 px-2 py-0.5 font-medium text-primary">
              {qualityLabels[quality] ?? quality}
            </span>{" "}
            quality.
          </Dialog.Description>
        </Dialog.Header>

        <Dialog.Footer>
          <Dialog.Close>
            <Button variant="secondary" type="button" disabled={downloading}>
              Cancel
            </Button>
          </Dialog.Close>
          <Button
            type="button"
            onClick={handleConfirm}
            loading={downloading}
            disabled={downloading || songsCount === 0}
          >
            Download
          </Button>
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog>
  )
}

export default DownloadConfirmDialog
