"use client"

import BottomPlayer from "@/src/components/BottomPlayer"
import FullscreenLyrics from "@/src/components/FullscreenLyrics"
import Header from "@/src/components/Header"
import LibraryBar from "@/src/components/LibraryBar"
import RightSidebar from "@/src/components/RightSidebar"
import { usePlayer } from "@/src/hooks/usePlayer"
import useUser from "@/src/hooks/useUser"
import { usePlayerStore } from "@/src/store/usePlayerStore"
import { useRouter } from "next/navigation"
import { NavRail, Spinner } from "panelui-web"
import { useEffect } from "react"

const MainLayout = ({ children }: { children: any }) => {
  const { token, isAuthenticated, isLoading, isFetching } = useUser()
  const router = useRouter()
  const { rightbarCollapse } = usePlayerStore()

  const { currentSong, seekTo } = usePlayer()

  useEffect(() => {
    if (!isLoading && !isFetching && (!isAuthenticated || !token)) {
      router.replace("/login")
    }
  }, [isLoading, isFetching, isAuthenticated, token, router])

  if (isLoading || isFetching || !isAuthenticated || !token) {
    return (
      <div className="flex h-dvh w-full items-center justify-center">
        <Spinner variant="dots" className="size-8" color="white" />
      </div>
    )
  }

  return (
    <div className={`flex h-dvh w-full flex-col overflow-hidden`}>
      {/* Header */}
      <div className="shrink-0">
        <Header />
      </div>

      <div
        className={`relative flex min-h-0 w-full flex-1 gap-2 overflow-hidden bg-background lg:px-2 ${rightbarCollapse && "pe-0"}`}
      >
        {/* library  */}
        <LibraryBar />

        <NavRail.Inset className="flex min-h-0 flex-1 flex-col overflow-hidden lg:rounded-lg! rounded-none border-0! border-transparent! bg-secondary">
          {children}
        </NavRail.Inset>

        {/* right content and queue */}
        {currentSong?.id && <RightSidebar />}
        <FullscreenLyrics onSeek={seekTo} />
      </div>

      <div className="shrink-0">
        <BottomPlayer />
      </div>
    </div>
  )
}

export default MainLayout
