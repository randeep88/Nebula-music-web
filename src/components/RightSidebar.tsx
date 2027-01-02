"use client"

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react"
import {
  ChevronLeft,
  Maximize2,
  Minimize2,
  PanelRightClose,
  X,
} from "lucide-react"
import { Button } from "panelui-web"
import SongOptionsSheet from "./SongOptionsSheet"
import { usePlayer } from "../hooks/usePlayer"
import { Icon } from "./Icon"
import { usePlayerStore } from "../store/usePlayerStore"
import { SafeImage } from "./SafeImage"
import { getArtists } from "./Songs"
import Link from "next/link"
import { useLibrary } from "../hooks/useLibrary"
import LyricsCard from "./LyricsCard"
import ArtistProfileCard from "./ArtistProfileCard"
import { useArtistData } from "../hooks/useArtistData"
import { useRouter } from "next/navigation"
import { useSongData } from "../hooks/useSongData"
import SimpleSong from "./SimpleSong"
import QueueList from "./QueueList"
import IconButton from "./IconButton"
import WithTooltip from "./ToolTip"

const MIN_WIDTH = 260
const MAX_WIDTH = 420
const DEFAULT_WIDTH = 420
const COLLAPSED_WIDTH = 40
const COLLAPSE_THRESHOLD = MIN_WIDTH - 40
const EXPAND_THRESHOLD = MIN_WIDTH

const clampWidth = (v: number) => Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, v))

const RightSidebar = () => {
  const [lyricsStatus, setLyricsStatus] = useState({
    hasSynced: false,
    hasPlain: false,
  })

  const hasAnyLyrics = lyricsStatus.hasSynced || lyricsStatus.hasPlain
  const router = useRouter()
  const seekTo = usePlayerStore((s) => s.seekTo)
  const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 })
  const [sheetOpen, setSheetOpen] = useState(false)
  const { activeItem, currentSong, queue, activeIndex } = usePlayer()
  const { queueOpen, setQueueOpen, rightbarCollapse, setRightbarCollapse } =
    usePlayerStore()
  const setFullscreenLyricsOpen = usePlayerStore(
    (s) => s.setFullscreenLyricsOpen
  )
  const { addSong, removeSong, isInLibrary } = useLibrary()

  const openFullscreen = useCallback(
    () => setFullscreenLyricsOpen(true),
    [setFullscreenLyricsOpen]
  )

  const nextSong = queue[activeIndex + 1]

  const a =
    currentSong?.artists.primary[0] ??
    currentSong?.artists.all[0] ??
    currentSong?.artists.featured[0]

  const { data: artist } = useArtistData(a?.id)
  const { data: nextSongDetail } = useSongData(nextSong?.mediaId)

  const isSongInLibrary = isInLibrary("song", currentSong?.id)

  const toggleLiked = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()
      if (isSongInLibrary) {
        removeSong(currentSong.id)
      } else {
        addSong(currentSong)
      }
    },
    [isSongInLibrary, removeSong, addSong, currentSong]
  )

  const artists = useMemo(() => getArtists(currentSong), [currentSong])

  const handleMenuClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation()

      const rect = e.currentTarget.getBoundingClientRect()

      setMenuPosition({
        x: rect.right,
        y: rect.bottom + 6,
      })

      setSheetOpen(true)
    },
    []
  )

  const [width, setWidth] = useState(DEFAULT_WIDTH)
  const [isResizing, setIsResizing] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isResizing) return
    const panel = panelRef.current
    if (!panel) return

    let collapsed = rightbarCollapse
    let latest = width
    let frame = 0

    const paint = () => {
      frame = 0
      panel.style.width = `${latest}px`
    }

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint)
    }

    const cancel = () => {
      if (frame) cancelAnimationFrame(frame)
      frame = 0
    }

    const onMove = (e: MouseEvent) => {
      if (collapsed) return

      const right = panel.getBoundingClientRect().right
      const raw = right - e.clientX

      if (raw < COLLAPSE_THRESHOLD) {
        collapsed = true
        cancel()
        setRightbarCollapse(true)
        return
      }

      latest = clampWidth(raw)
      schedule()
    }

    const onUp = () => {
      cancel()
      if (!collapsed) setWidth(latest)
      setIsResizing(false)
    }

    document.body.style.cursor = "col-resize"
    document.body.style.userSelect = "none"
    window.addEventListener("mousemove", onMove)
    window.addEventListener("mouseup", onUp)

    return () => {
      document.body.style.cursor = ""
      document.body.style.userSelect = ""
      window.removeEventListener("mousemove", onMove)
      window.removeEventListener("mouseup", onUp)
      cancel()
    }
  }, [isResizing])

  return (
    <div
      ref={panelRef}
      style={rightbarCollapse ? undefined : { width }}
      className={`group/queue-parent relative lg:flex hidden h-full shrink-0 flex-col overflow-hidden rounded-lg bg-secondary select-none ${
        rightbarCollapse ? "w-10 hover:w-15" : ""
      } ${isResizing ? "" : "transition-[width] duration-200 ease-in-out"}`}
    >
      {!rightbarCollapse && (
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize now playing"
          onMouseDown={(e) => {
            e.preventDefault()
            setIsResizing(true)
          }}
          onDoubleClick={() => {
            setRightbarCollapse(false)
            setWidth(DEFAULT_WIDTH)
          }}
          className="absolute top-0 left-0 z-20 h-full w-1 cursor-col-resize hover:bg-white/40 active:bg-white/50"
        />
      )}

      <div
        className={`group/queue flex h-full w-full min-w-0 flex-col overflow-hidden rounded-lg bg-secondary select-none`}
      >
        {!rightbarCollapse ? (
          <div
            className={`z-10 flex h-full min-h-0 w-full flex-1 flex-col gap-3 ${
              rightbarCollapse ? "p-2" : "p-4"
            }`}
          >
            {/* Header */}
            <div
              className={`flex w-full shrink-0 items-center ${
                rightbarCollapse ? "justify-center" : ""
              }`}
            >
              {!rightbarCollapse && (
                <div className="flex h-full w-full min-w-0 items-center gap-3">
                  <div className="flex w-0 shrink-0 items-center justify-center overflow-hidden opacity-0 transition-all duration-200 group-hover/queue:mr-1 group-hover/queue:w-5 group-hover/queue:opacity-100">
                    <WithTooltip text="Hide Now Playing view">
                      <PanelRightClose
                        size={20}
                        onClick={() => setRightbarCollapse(true)}
                        className="shrink-0 cursor-pointer text-neutral-400 hover:text-white"
                      />
                    </WithTooltip>
                  </div>

                  <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
                    <span
                      onClick={() => {
                        router.push(`/album/${currentSong?.album?.id}`)
                      }}
                      className="-ms-2 cursor-pointer truncate font-semibold whitespace-nowrap hover:underline"
                    >
                      {currentSong?.album?.name}
                    </span>

                    <div
                      className={`flex items-center transition-opacity ${
                        sheetOpen
                          ? "opacity-100"
                          : "opacity-0 group-hover/queue:opacity-100"
                      }`}
                    >
                      <WithTooltip text="More">
                        <IconButton
                          onClick={handleMenuClick}
                          size="md"
                          icon={<Icon name="more_horiz" size={23} />}
                        />
                      </WithTooltip>

                      {hasAnyLyrics && (
                        <WithTooltip text="Expand Now Playing view">
                          <IconButton
                            onClick={openFullscreen}
                            size="md"
                            icon={<Maximize2 size={18} />}
                          />
                        </WithTooltip>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Content */}
            <div className="flex min-h-0 w-full min-w-0 flex-1 scrollbar-none flex-col gap-5 overflow-y-auto">
              <div>
                <SafeImage
                  name="bottom player"
                  uri={activeItem?.artwork}
                  className="aspect-square w-full rounded-md object-cover"
                />
              </div>
              <div className="flex w-full items-center justify-between">
                <div className="max-w-[90%]">
                  {/* title */}
                  <p
                    onClick={() => router.push(`/track/${currentSong.id}`)}
                    className="line-clamp-2 cursor-pointer text-2xl font-semibold wrap-break-word hover:underline"
                  >
                    {activeItem?.title}
                  </p>

                  {/* artists */}
                  <p className="line-clamp-2 w-full text-sm wrap-break-word text-white/60 group-hover:text-white">
                    {artists.length > 0
                      ? artists.map((artist: any, index: number) => (
                          <React.Fragment key={artist?.id ?? index}>
                            {index > 0 && ", "}
                            {artist?.id ? (
                              <Link
                                href={`/artist/${artist.id}`}
                                onClick={(e) => e.stopPropagation()}
                                className="hover:text-white hover:underline"
                              >
                                {artist.name}
                              </Link>
                            ) : (
                              artist?.name
                            )}
                          </React.Fragment>
                        ))
                      : (currentSong?.primaryArtists ?? "Unknown artist")}
                  </p>
                </div>

                {/* Add to library button */}
                <WithTooltip
                  text={
                    isSongInLibrary
                      ? "Remove from Liked Songs"
                      : "Add to liked Songs"
                  }
                >
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={toggleLiked}
                    className={`rounded-full p-0 transition-opacity hover:bg-transparent!`}
                  >
                    {isSongInLibrary ? (
                      <Icon
                        filled
                        name="check_circle"
                        size={25}
                        className="text-primary"
                      />
                    ) : (
                      <Icon
                        name="add_circle"
                        size={25}
                        className="text-white/60 transition-all hover:text-white"
                      />
                    )}
                  </Button>
                </WithTooltip>
              </div>

              {/* lyrics */}
              <div>
                <LyricsCard
                  currentSong={currentSong}
                  onSeek={(time) => seekTo(time)}
                  onStatusChange={setLyricsStatus}
                />
              </div>

              {/* about the artist */}
              <div>
                <ArtistProfileCard
                  name={artist?.name}
                  id={artist?.id}
                  image={artist?.image?.[2]?.url}
                  isVerified={artist?.isVerified}
                  followers={artist?.followerCount}
                  dateOfBirth={artist?.dob}
                />
              </div>

              {/* Next song in queu */}
              {nextSongDetail?.[0] && (
                <div className="rounded-lg bg-white/5 p-2">
                  <div className="flex items-center justify-between p-2">
                    <p className="text-base font-semibold">Next in queue</p>
                    <Button
                      onClick={() => setQueueOpen(true)}
                      className="rounded-full bg-white/5 hover:bg-white/10!"
                      size="sm"
                      variant="ghost"
                    >
                      Open queue
                    </Button>
                  </div>
                  <SimpleSong
                    handlePlaySong={() => {}}
                    item={nextSongDetail?.[0]}
                  />
                </div>
              )}
            </div>

            {/* ================= queue ================= */}
            <div
              className={`absolute inset-0 z-30 flex flex-col rounded-lg bg-secondary transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                queueOpen
                  ? "pointer-events-auto translate-y-0 opacity-100"
                  : "pointer-events-none translate-y-1/2 opacity-0"
              }`}
            >
              <div className="min-h-0 flex-1">
                <QueueList />
              </div>
            </div>
          </div>
        ) : (
          <div
            onClick={() => setRightbarCollapse(false)}
            className="group flex h-full w-full flex-1 cursor-pointer items-center justify-center"
          >
            <WithTooltip text="Show Now Playing view">
              <ChevronLeft className="z-999 text-muted-foreground group-hover:text-white" />
            </WithTooltip>
          </div>
        )}

        <SongOptionsSheet
          menuPosition={menuPosition}
          song={currentSong}
          setSheetOpen={setSheetOpen}
          sheetOpen={sheetOpen}
          showAddButton={true}
        />
      </div>
    </div>
  )
}

export default RightSidebar
