import { PickedImage } from "./pickImage"

const IMAGEKIT_PUBLIC_KEY = process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY
const IMAGEKIT_PRIVATE_KEY = process.env.NEXT_PUBLIC_IMAGEKIT_PRIVATE_KEY

export const uploadImage = async (
  picked: PickedImage | File
): Promise<string> => {
  const file = picked instanceof File ? picked : picked.file

  if (!(file instanceof File) || file.size === 0) {
    throw new Error("Invalid image file selected")
  }

  const formData = new FormData()
  formData.append("file", file)
  formData.append("fileName", file.name || `image_${Date.now()}.jpg`)
  formData.append("publicKey", IMAGEKIT_PUBLIC_KEY!)

  const res = await fetch("https://upload.imagekit.io/api/v1/files/upload", {
    method: "POST",
    body: formData,
    headers: {
      Authorization: "Basic " + btoa(IMAGEKIT_PRIVATE_KEY + ":"),
    },
  })

  const data = await res.json()

  if (!res.ok || !data.url) {
    throw new Error(data?.message || `Image upload failed (${res.status})`)
  }

  return data.url as string
}