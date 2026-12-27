"use client"

import { useRouter } from "next/navigation"

export const useOpenArtistSection = () => {
  const router = useRouter()

  const openArtistSection = (
    id: string,
    section: string,
    title: string
  ) => {
    router.push(
      `/artist/${id}/${section}?title=${encodeURIComponent(title)}`
    )
  }

  return { openArtistSection }
}