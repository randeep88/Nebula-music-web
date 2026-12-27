import { useState } from "react"
import { useToast } from "panelui-web"
import { pickImage } from "@/src/utils/pickImage"
import { uploadImage } from "@/src/utils/uploadImage"

export const useImageUpload = () => {
  const toast = useToast()
  const [uploading, setUploading] = useState(false)

  const pickAndUpload = async (): Promise<string | null> => {
    const picked = await pickImage()
    if (!picked) return null

    setUploading(true)
    try {
      return await uploadImage(picked)
    } catch (err: any) {
      toast.add({
        title: err?.message || "Image upload failed",
        type: "destructive",
      })
      return null
    } finally {
      URL.revokeObjectURL(picked.previewUrl)
      setUploading(false)
    }
  }

  return { pickAndUpload, uploading }
}