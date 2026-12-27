"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { Loader2, UserPen } from "lucide-react"
import { Button, Dialog, Field, Input } from "panelui-web"
import { Icon } from "@/src/components/Icon"
import useUser from "@/src/hooks/useUser"
import { useImageUpload } from "@/src/hooks/useImageUpload"
import { useUpdateProfile } from "@/src/hooks/useUpdateProfile"

type EditProfileValues = {
  username: string
  profilePic: string
}

const EditProfileContent = ({ onDone }: { onDone: () => void }) => {
  const { user, refetchUser } = useUser()
  const { pickAndUpload, uploading } = useImageUpload()
  const { updateProfile, saving } = useUpdateProfile()

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<EditProfileValues>({
    defaultValues: {
      username: user?.username ?? "",
      profilePic: user?.profilePic ?? "",
    },
  })

  const profilePic = watch("profilePic")

  const handleChoosePhoto = async () => {
    if (uploading) return
    const url = await pickAndUpload()
    if (url) {
      setValue("profilePic", url, { shouldDirty: true })
    }
  }

  const onSubmit = async (values: EditProfileValues) => {
    const ok = await updateProfile({
      username: values.username.trim(),
      profilePic: values.profilePic,
    })
    if (ok) {
      refetchUser()
      onDone()
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Dialog.Header>
        <Dialog.Title>Edit profile</Dialog.Title>
        <Dialog.Description>Update your photo and username.</Dialog.Description>
      </Dialog.Header>

      <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-stretch">
        {/* Circular Profile Picture Picker */}
        <div className="group relative size-44 shrink-0 self-center overflow-hidden rounded-full bg-muted">
          <div className="flex h-full w-full items-center justify-center">
            {uploading ? (
              <Loader2 className="size-6 animate-spin text-neutral-300" />
            ) : profilePic ? (
              <img
                src={profilePic}
                alt={user?.username || "Profile picture"}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-4xl font-bold text-white uppercase">
                {user?.username?.[0] ?? "U"}
              </span>
            )}
          </div>

          {!uploading && (
            <div
              onClick={handleChoosePhoto}
              className="absolute inset-0 flex cursor-pointer flex-col items-center justify-center gap-1.5 bg-black/70 text-sm font-medium text-white opacity-0 transition-opacity group-hover:opacity-100"
            >
              <Icon name="edit" size={34} />
              <span>Choose photo</span>
            </div>
          )}
        </div>

        {/* Inputs & Actions */}
        <div className="flex w-full flex-col justify-between gap-4">
          <div className="flex flex-col gap-4">
            <Field>
              <Field.Label>Username</Field.Label>
              <Input
                type="text"
                placeholder="Enter your username"
                autoComplete="username"
                {...register("username", {
                  validate: (value) =>
                    !value?.trim() ? "Please enter your username." : true,
                })}
              />
              {errors.username && (
                <p className="text-sm text-destructive" role="alert">
                  {errors.username.message}
                </p>
              )}
            </Field>

            <Field>
              <Field.Label>Email</Field.Label>
              <Input type="email" disabled readOnly value={user?.email ?? ""} />
            </Field>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <Dialog.Close>
              <Button type="button" variant="ghost">
                Cancel
              </Button>
            </Dialog.Close>
            <Button
              type="submit"
              loading={saving}
              disabled={uploading || saving}
            >
              {saving ? "Saving..." : "Save"}
            </Button>
          </div>
        </div>
      </div>
    </form>
  )
}

const EditProfileDialog = ({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <Dialog.Content color="#18181b" className="max-w-xl">
        {open && <EditProfileContent onDone={() => onOpenChange(false)} />}
      </Dialog.Content>
    </Dialog>
  )
}

export default EditProfileDialog
