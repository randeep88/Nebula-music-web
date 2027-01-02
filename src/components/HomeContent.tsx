"use client"

import { useMemo } from "react"
import TrendingSongList from "./TrendingSongList"
import FeaturedPlaylistList from "./FeaturedPlaylists"
import NewReleasesList from "./NewReleasesList"
import RecentsList from "./RecentsList"
import { RecentItem, useRecentStore } from "../store/useRecentStore"
import { usePlayer } from "../hooks/usePlayer"
import DailyMixList from "./DailyMixList"
import SuggestedSongsList from "./SuggestedSongsList"
import MoreLikeThis from "./MoreLikeThis"
import { useDominantColor } from "../hooks/useDominantColor"
import QuickPlayGrid from "./QuickPlayGrid"
import { useUniversalPlay } from "../hooks/useUniversalPlay"

const HomeContent = () => {
  const { addRecent, recents } = useRecentStore()
  const { currentSong } = usePlayer()
  const { playEntity } = useUniversalPlay()

  const uri = currentSong?.image?.[2]?.url
  const dominantColor = useDominantColor(uri, "#121212")

  const recentSongs = useMemo(
    () =>
      recents
        .filter((item) => item.type === "song" && item.data)
        .map((item) => item.data),
    [recents]
  )

  const handleRecentPress = (item: RecentItem) => {
    if (item.type === "song") {
      const songObj = item.data ?? item
      if (!songObj?.id) return

      playEntity({
        type: "song",
        id: songObj.id,
        title: songObj.name ?? songObj.title ?? item.title,
        item: songObj,
        tracks: recentSongs,
      })
      return
    }

    addRecent(item)
  }

  return (
    <div className="relative isolate lg:py-10 py-5">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-96 transition-colors duration-700 ease-in-out"
        style={{
          backgroundColor: dominantColor,
          opacity: 0.7,
          maskImage:
            "linear-gradient(to top, transparent 0%, rgba(0, 0, 0, 0.5) 60%, black 100%)",
          WebkitMaskImage:
            "linear-gradient(to top, transparent 0%, rgba(0, 0, 0, 0.5) 60%, black 100%)",
        }}
      />

      <div className="relative lg:space-y-10 space-y-5">
        <QuickPlayGrid />
        <DailyMixList />
        <SuggestedSongsList />
        <RecentsList onPress={handleRecentPress} />
        <TrendingSongList title="Punjabi Hits" language="punjabi" />
        <TrendingSongList title="Hindi Hits" language="hindi" />
        <TrendingSongList title="Global Hits" language="english" />
        <NewReleasesList title="New Releases" />
        <FeaturedPlaylistList title="Featured Playlists" />
        <MoreLikeThis />
      </div>
    </div>
  )
}

export default HomeContent
