"use client"

import { Button, Dialog } from "panelui-web"

type ClearRecentDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
}

const ClearRecentDialog = ({
  open,
  onOpenChange,
  onConfirm,
}: ClearRecentDialogProps) => {
  const handleConfirm = () => {
    onConfirm()
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <Dialog.Content className="max-w-md">
        <Dialog.Header>
          <Dialog.Title className="flex items-center gap-2">
            Clear Recents
          </Dialog.Title>
          <Dialog.Description className="pt-1 text-sm text-neutral-300">
            Are you sure you want to clear Recents?
          </Dialog.Description>
        </Dialog.Header>

        <Dialog.Footer>
          <Dialog.Close>
            <Button type="button" variant="secondary">
              Cancel
            </Button>
          </Dialog.Close>
          <Button type="button" onClick={handleConfirm}>
            Clear
          </Button>
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog>
  )
}

export default ClearRecentDialog
