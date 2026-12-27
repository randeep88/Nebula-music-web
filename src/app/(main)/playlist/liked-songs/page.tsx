"use client"

import { useMemo } from "react"
import DetailPage from "@/src/components/DetailPage"
import { useLibrary } from "@/src/hooks/useLibrary"
import { Spinner } from "panelui-web"

const LikedSongs = () => {
  const { libraryItems, isLoading } = useLibrary()

  const songs = useMemo(
    () =>
      (libraryItems ?? [])
        .filter((item: any) => item.type === "song" && item.success)
        .map((item: any) => item.data?.[0])
        .filter(Boolean)
        .reverse(),
    [libraryItems]
  )
  if (isLoading) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <Spinner variant="dots" className="size-8" color="white" />
      </div>
    )
  }

  return (
    <DetailPage
      type="Playlist"
      title="Liked Songs"
      uri="/assets/images/lb3.png"
      songs={songs}
      songProps={{ showAddButton: false }}
      isLoading={isLoading}
      emptyLabel="liked songs"
      emptyDescription="Tap the '+' icon on any song to add it here."
    />
  )
}

export default LikedSongs
