export interface PickedImage {
  file: File
  previewUrl: string
}

export const pickImage = (): Promise<PickedImage | null> => {
  return new Promise((resolve) => {
    const input = document.createElement("input")
    input.type = "file"
    input.accept = "image/*"

    let settled = false
    const finish = (result: PickedImage | null) => {
      if (settled) return
      settled = true
      input.remove()
      resolve(result)
    }

    input.onchange = () => {
      const file = input.files?.[0]
      if (!file) {
        finish(null)
        return
      }
      finish({
        file,
        previewUrl: URL.createObjectURL(file),
      })
    }

    input.oncancel = () => finish(null)

    input.click()
  })
}