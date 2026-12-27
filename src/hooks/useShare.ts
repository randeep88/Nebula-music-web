"use client"

import { useCallback } from "react"
import AppToast from "@/src/components/Toast"
import { getShareUrl } from "@/src/utils/share"

type ShareInput = {
  path: string
  title?: string
  text?: string
}

export const useShare = () => {
  const { showToast } = AppToast()

  const share = useCallback(
    async ({ path, title, text }: ShareInput) => {
      const url = getShareUrl(path)

      if (typeof navigator !== "undefined" && navigator.share) {
        try {
          await navigator.share({ title, text, url })
          return
        } catch (e) {
          if (e instanceof DOMException && e.name === "AbortError") return
        }
      }

      try {
        await navigator.clipboard.writeText(url)
        showToast({ message: "Link copied", variant: "success" })
      } catch {
        showToast({ message: "Could not copy link", variant: "destructive" })
      }
    },
    [showToast]
  )

  const copyLink = useCallback(
    async (path: string) => {
      try {
        await navigator.clipboard.writeText(getShareUrl(path))
        showToast({ message: "Link copied", variant: "success" })
      } catch {
        showToast({ message: "Could not copy link", variant: "destructive" })
      }
    },
    [showToast]
  )

  return { share, copyLink }
}
