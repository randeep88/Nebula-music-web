"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { AudioLines, Minimize2 } from "lucide-react"
import Link from "next/link"
import { usePlayer } from "@/src/hooks/usePlayer"
import { useDominantColor } from "@/src/hooks/useDominantColor"
import { usePlayerStore } from "@/src/store/usePlayerStore"
import { useProgressStore } from "@/src/store/useProgressStore"
import { getLyrics } from "@/src/services/lyrics"
import {
  findActiveLine,
  parseSyncedLyrics,
  type Lyrics,
} from "@/src/utils/lyrics"
import GradientOverlay from "./GradientOverlay"
import SongOptionsSheet from "./SongOptionsSheet"
import { Icon } from "./Icon"
import IconButton from "./IconButton"
import WithTooltip from "./ToolTip"
import { usePathname } from "next/navigation"

const EXIT_MS = 300
const FOCUS_RATIO = 0.35
const MASK = "linear-gradient(to bottom, transparent 0%, black 12%, black 100%)"

type Props = {
  onSeek?: (time: number) => void
}

const FullscreenLyrics = ({ onSeek }: Props) => {
  const open = usePlayerStore((s) => s.fullscreenLyricsOpen)
  const setOpen = usePlayerStore((s) => s.setFullscreenLyricsOpen)
  const { currentSong } = usePlayer()
  const position = useProgressStore((s) => s.position)
  const dominantColor = useDominantColor(
    currentSong?.image?.[2]?.url,
    "#18181b"
  )

  const pathname = usePathname()
  const searchQuery = usePlayerStore((s) => s.searchQuery)
  const prevPathRef = useRef(pathname)
  const prevSearchRef = useRef(searchQuery)

  useEffect(() => {
    if (prevPathRef.current !== pathname) {
      prevPathRef.current = pathname
      if (open) setOpen(false)
    }
  }, [pathname, open, setOpen])

  useEffect(() => {
    if (prevSearchRef.current !== searchQuery) {
      prevSearchRef.current = searchQuery
      if (open && searchQuery.trim()) setOpen(false)
    }
  }, [searchQuery, open, setOpen])

  const [following, setFollowing] = useState(true)
  const [activeOffscreen, setActiveOffscreen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [closing, setClosing] = useState(false)

  const scrollRef = useRef<HTMLDivElement>(null)
  const lineRefs = useRef<(HTMLButtonElement | null)[]>([])
  const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 })
  const [sheetOpen, setSheetOpen] = useState(false)
  const [mode, setMode] = useState<"synced" | "plain">("synced")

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

  const { data: lyrics = null, isLoading } = useQuery<Lyrics | null>({
    queryKey: ["lyrics", currentSong?.id],
    queryFn: () =>
      getLyrics({
        trackName: currentSong.name,
        artistName: currentSong.artists?.primary?.[0]?.name,
        albumName: currentSong.album?.name,
        duration: currentSong.duration,
      }),
    enabled: open && !!currentSong?.id,
    staleTime: 24 * 60 * 60 * 1000,
    gcTime: 7 * 24 * 60 * 60 * 1000,
    retry: false,
    refetchOnWindowFocus: false,
  })

  const syncedLines = useMemo(
    () => (lyrics?.syncedLyrics ? parseSyncedLyrics(lyrics.syncedLyrics) : []),
    [lyrics?.syncedLyrics]
  )
  const plainText = lyrics?.plainLyrics ?? ""
  const hasSynced = syncedLines.length > 0
  const hasPlain = !!plainText

  const effectiveMode: "synced" | "plain" =
    mode === "synced" && hasSynced ? "synced" : hasPlain ? "plain" : "synced"

  const useSynced = effectiveMode === "synced" && hasSynced

  const activeIndex = useMemo(
    () => (hasSynced ? findActiveLine(syncedLines, position) : -1),
    [syncedLines, position, hasSynced]
  )

  useEffect(() => {
    if (open) {
      setClosing(false)
      setMounted(true)
      return
    }

    if (!mounted) return

    setClosing(true)
    const timer = setTimeout(() => {
      setMounted(false)
      setClosing(false)
    }, EXIT_MS)
    return () => clearTimeout(timer)
  }, [open, mounted])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, setOpen])

  useEffect(() => {
    const el = scrollRef.current
    if (!el || !hasSynced || !mounted) return

    const measure = () => {
      const line = lineRefs.current[activeIndex]
      if (!line) {
        setActiveOffscreen(false)
        return
      }
      const box = el.getBoundingClientRect()
      const lineBox = line.getBoundingClientRect()
      setActiveOffscreen(lineBox.bottom <= box.top || lineBox.top >= box.bottom)
    }

    const onUserScroll = () => setFollowing(false)

    el.addEventListener("wheel", onUserScroll, { passive: true })
    el.addEventListener("touchmove", onUserScroll, { passive: true })
    el.addEventListener("scroll", measure, { passive: true })
    measure()

    return () => {
      el.removeEventListener("wheel", onUserScroll)
      el.removeEventListener("touchmove", onUserScroll)
      el.removeEventListener("scroll", measure)
    }
  }, [hasSynced, mounted, activeIndex])

  useEffect(() => {
    if (!following || activeIndex < 0) return
    const container = scrollRef.current
    const line = lineRefs.current[activeIndex]
    if (!container || !line) return

    container.scrollTo({
      top: Math.max(0, line.offsetTop - container.clientHeight * FOCUS_RATIO),
      behavior: "smooth",
    })
  }, [activeIndex, following])

  useEffect(() => {
    setFollowing(true)
    setActiveOffscreen(false)
    lineRefs.current = []
  }, [currentSong?.id])

  if (!mounted) return null

  const showSync = hasSynced && !following && activeOffscreen

  return (
    <div
      className={`absolute inset-0 z-50 mx-2 flex flex-col overflow-hidden ${
        closing ? "lyrics-slide-out" : "lyrics-slide-in"
      }`}
      style={{ backgroundColor: dominantColor }}
    >
      <GradientOverlay height={200} />

      <div className="relative min-h-0 flex-1">
        <Link
          href={`/album/${currentSong?.album?.id}`}
          className="absolute top-5 left-6 z-10 max-w-sm truncate text-base font-bold text-white hover:underline"
        >
          {currentSong?.album?.name ?? ""}
        </Link>

        <div className="absolute top-4 right-5 z-10 flex items-center">
          <WithTooltip text="Synced Lyrics">
            <IconButton
              disabled={!hasSynced}
              size="lg"
              active={effectiveMode === "synced"}
              onClick={() => setMode("synced")}
              icon={
                <Icon
                  name="lyrics"
                  filled={effectiveMode === "synced"}
                  size={23}
                />
              }
            />
          </WithTooltip>

          <WithTooltip text="Plain Lyrics">
            <IconButton
              disabled={!hasPlain}
              size="lg"
              active={effectiveMode === "plain"}
              onClick={() => setMode("plain")}
              icon={
                <Icon
                  name="article"
                  filled={effectiveMode === "plain"}
                  size={23}
                />
              }
            />
          </WithTooltip>

          <div className="mx-1 h-5 w-[1] flex-1 bg-white/15" />

          <WithTooltip text={`More options for ${currentSong?.name}`}>
            <IconButton
              onClick={handleMenuClick}
              size="lg"
              icon={<Icon name="more_horiz" size={23} />}
            />
          </WithTooltip>

          <WithTooltip text="Minimize Now Playing view">
            <IconButton
              onClick={() => setOpen(false)}
              size="lg"
              icon={<Minimize2 size={20} />}
            />
          </WithTooltip>
        </div>

        {useSynced ? (
          <div
            ref={scrollRef}
            className="relative h-full w-full overflow-y-auto px-110 pt-[20vh] pb-[60vh] select-none [&::-webkit-scrollbar]:hidden"
            style={{ maskImage: MASK, WebkitMaskImage: MASK }}
          >
            <div className="flex flex-col items-start gap-7">
              {syncedLines.map((line, index) => {
                const isActive = index === activeIndex

                return (
                  <button
                    key={`${line.time}-${index}`}
                    ref={(el) => {
                      lineRefs.current[index] = el
                    }}
                    type="button"
                    onClick={() => {
                      onSeek?.(line.time)
                      setFollowing(true)
                    }}
                    className={`w-full cursor-pointer text-left text-6xl leading-tight font-bold transition-all duration-300 ease-out hover:text-white hover:underline ${
                      isActive
                        ? "origin-left scale-[1.03] text-white"
                        : "text-white/35"
                    }`}
                  >
                    {line.text || "♪"}
                  </button>
                )
              })}
            </div>
          </div>
        ) : (
          <div className="h-full [scrollbar-width:none] overflow-y-auto px-110 py-8 [&::-webkit-scrollbar]:hidden">
            <p className="z-0 text-5xl leading-relaxed font-bold whitespace-pre-line text-white/90">
              {isLoading ? "Loading lyrics…" : plainText || "No lyrics found"}
            </p>
          </div>
        )}

        {showSync && (
          <button
            type="button"
            onClick={() => setFollowing(true)}
            className="absolute bottom-10 left-1/2 z-20 flex -translate-x-1/2 cursor-pointer items-center gap-2 rounded-full bg-white px-6 py-3 text-base font-semibold text-black shadow-lg transition-all active:scale-97"
          >
            <AudioLines />
            Sync
          </button>
        )}
      </div>

      <SongOptionsSheet
        menuPosition={menuPosition}
        song={currentSong}
        setSheetOpen={setSheetOpen}
        sheetOpen={sheetOpen}
        showAddButton={true}
      />
    </div>
  )
}

export default FullscreenLyrics
