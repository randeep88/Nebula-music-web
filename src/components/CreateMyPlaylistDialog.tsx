"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { Loader2, Music } from "lucide-react"
import { Button, Dialog, Field, Input } from "panelui-web"
import { Icon } from "@/src/components/Icon"
import { useImageUpload } from "@/src/hooks/useImageUpload"
import useMyPlaylist from "@/src/hooks/useMyPlaylist"

type CreateFormValues = {
  name: string
  coverImage: string
}

const CreateMyPlaylistContent = ({ onDone }: { onDone: () => void }) => {
  const { pickAndUpload, uploading } = useImageUpload()
  const { createPlaylist, creatingPlaylist } = useMyPlaylist()

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CreateFormValues>({
    defaultValues: {
      name: "",
      coverImage: "",
    },
  })

  register("coverImage", {
    validate: (value) =>
      !value?.trim() ? "Please choose a cover image." : true,
  })

  const coverImage = watch("coverImage")

  const handleChoosePhoto = async () => {
    if (uploading) return
    const url = await pickAndUpload()
    if (url) {
      setValue("coverImage", url, { shouldDirty: true, shouldValidate: true })
    }
  }

  const handleRemovePhoto = (e: React.MouseEvent) => {
    e.stopPropagation()
    setValue("coverImage", "", { shouldDirty: true, shouldValidate: true })
  }

  const onSubmit = async (values: CreateFormValues) => {
    try {
      await createPlaylist({
        name: values.name.trim(),
        coverImage: values.coverImage,
      })
      onDone()
    } catch (error) {
      console.error("Playlist creation failed:", error)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Dialog.Header>
        <Dialog.Title>Create Playlist</Dialog.Title>
        <Dialog.Description>
          Give your playlist a name and choose a cover image.
        </Dialog.Description>
      </Dialog.Header>

      <div className="flex justify-between gap-5 p-5">
        <div className="flex shrink-0 flex-col gap-1.5">
          <div
            className={`group relative size-50 overflow-hidden rounded-lg bg-muted ${
              errors.coverImage ? "ring-1 ring-destructive" : ""
            }`}
          >
            {/* Cover / Placeholder */}
            <div className="flex h-full w-full items-center justify-center">
              {uploading ? (
                <Loader2 className="size-6 animate-spin text-neutral-300" />
              ) : coverImage ? (
                <img
                  src={coverImage}
                  alt="Playlist cover"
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

                {/* {coverImage && (
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    className="mt-1 cursor-pointer text-sm font-normal text-neutral-300 hover:text-white hover:underline"
                  >
                    Remove photo
                  </button>
                )} */}
              </div>
            )}
          </div>

          {errors.coverImage && (
            <p className="text-sm text-destructive" role="alert">
              {errors.coverImage.message}
            </p>
          )}
        </div>

        <div className="flex w-full flex-col items-end justify-between">
          <Field>
            <Field.Label>Playlist Name</Field.Label>

            <Input
              type="text"
              placeholder="e.g. My Favorites"
              {...register("name", {
                validate: (value) =>
                  !value?.trim() ? "Please enter a playlist name." : true,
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
            <Button variant="ghost" className="hover:bg-transparent!">
              Cancel
            </Button>
            </Dialog.Close>
            <Button
              type="submit"
              loading={creatingPlaylist}
              disabled={uploading || creatingPlaylist}
            >
              {creatingPlaylist ? "Creating..." : "Create Playlist"}
            </Button>
          </div>
        </div>
      </div>
    </form>
  )
}

type CreateMyPlaylistDialogProps = {
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

const CreateMyPlaylistDialog = ({
  open: controlledOpen,
  onOpenChange,
}: CreateMyPlaylistDialogProps) => {
  const [innerOpen, setInnerOpen] = useState(false)

  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : innerOpen

  const setOpen = (value: boolean) => {
    if (!isControlled) setInnerOpen(value)
    onOpenChange?.(value)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Dialog.Content className="max-w-xl">
        {open && <CreateMyPlaylistContent onDone={() => setOpen(false)} />}
      </Dialog.Content>
    </Dialog>
  )
}

export default CreateMyPlaylistDialog
