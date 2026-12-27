"use client"

import { useRouter } from "next/navigation"

export const useOpenSection = () => {
  const router = useRouter()

  const openSection = (sectionKey: string, title: string) => {
    router.push(
      `/section/${sectionKey}?title=${encodeURIComponent(title)}`
    )
  }

  return { openSection }
}