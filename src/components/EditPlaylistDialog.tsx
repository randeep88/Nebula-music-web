"use client"

import { useForm } from "react-hook-form"
import { Loader2, Music } from "lucide-react"
import { Button, Dialog, Field, Input } from "panelui-web"
import { Icon } from "@/src/components/Icon"
import { useImageUpload } from "@/src/hooks/useImageUpload"
import useMyPlaylist from "@/src/hooks/useMyPlaylist"

type EditFormValues = {
  playlistId: string
  name: string
  coverImage: string | null
}

const EditPlaylistContent = ({
  onDone,
  playlist,
}: {
  onDone: () => void
  playlist: any
}) => {
  const { pickAndUpload, uploading } = useImageUpload()
  const { updatePlaylist, updatingPlaylist } = useMyPlaylist()

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<EditFormValues>({
    defaultValues: {
      playlistId: String(playlist?._id ?? playlist?.id ?? ""),
      name: playlist?.name ?? "",
      coverImage: playlist?.coverImage ?? "",
    },
  })

  const coverImage = watch("coverImage")

  const handleChoosePhoto = async () => {
    if (uploading) return
    const url = await pickAndUpload()

    console.log(url)
    if (url) {
      setValue("coverImage", url, { shouldDirty: true })
    }
  }

  const handleRemovePhoto = (e: React.MouseEvent) => {
    e.stopPropagation()
    setValue("coverImage", "", { shouldDirty: true })
  }

  const onSubmit = async (values: EditFormValues) => {
    try {
      await updatePlaylist({
        ...values,
        name: values.name.trim(),
        coverImage: values.coverImage || "",
      })
      onDone()
    } catch (error) {
      console.error("Playlist update failed:", error)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Dialog.Header>
        <Dialog.Title>Edit Playlist</Dialog.Title>
        <Dialog.Description>
          Update your Playlist Cover Image and Name.
        </Dialog.Description>
      </Dialog.Header>

      <div className="flex justify-between gap-5 p-5">
        <div className="group relative size-50 shrink-0 overflow-hidden rounded-lg bg-muted">
          {/* Cover / Placeholder */}
          <div className="flex h-full w-full items-center justify-center">
            {uploading ? (
              <Loader2 className="size-6 animate-spin text-neutral-300" />
            ) : coverImage ? (
              <img
                src={coverImage}
                alt={playlist?.name || "Playlist cover"}
                className="h-full w-full object-cover"
              />
            ) : (
              <Music className="size-16 text-neutral-400" />
            )}
          </div>

          {/* Hover Overlay */}
          {!uploading && (
            <div
              onClick={handleChoosePhoto}
              className="absolute inset-0 flex cursor-pointer flex-col items-center justify-center gap-2 bg-black/70 text-base font-medium text-white opacity-0 transition-opacity group-hover:opacity-100"
            >
              <Icon name="edit" size={40} />
              <span>Choose photo</span>
            </div>
          )}
        </div>

        <div className="flex w-full flex-col items-end justify-between">
          <Field>
            <Field.Label>Playlist Name</Field.Label>

            <Input
              type="text"
              placeholder="Enter your playlist name"
              {...register("name", {
                validate: (value) =>
                  !value?.trim() ? "Please enter your playlist name." : true,
              })}
            />

            {errors.name && (
              <p className="text-sm text-destructive" role="alert">
                {errors.name.message}
              </p>
            )}
          </Field>

          <div className="flex items-center gap-3">
            <Dialog.Close>
              <Button type="button" variant="ghost">
                Cancel
              </Button>
            </Dialog.Close>
            <Button
              type="submit"
              loading={updatingPlaylist}
              disabled={uploading || updatingPlaylist}
            >
              {updatingPlaylist ? "Saving..." : "Save"}
            </Button>
          </div>
        </div>
      </div>
    </form>
  )
}

const EditMyPlaylistDialog = ({
  playlist,
  open,
  onOpenChange,
}: {
  playlist: any
  open: boolean
  onOpenChange: (open: boolean) => void
}) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <Dialog.Content className="max-w-xl">
        {open && (
          <EditPlaylistContent
            onDone={() => onOpenChange(false)}
            playlist={playlist}
          />
        )}
      </Dialog.Content>
    </Dialog>
  )
}

export default EditMyPlaylistDialog
