"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import type { MutableRefObject } from "react"
import { useQuery } from "@tanstack/react-query"
import { AlignLeft, AudioLines, Maximize2 } from "lucide-react"
import { getLyrics } from "../services/lyrics"
import { useDominantColor } from "../hooks/useDominantColor"
import { useProgressStore } from "../store/useProgressStore"
import { usePlayerStore } from "../store/usePlayerStore"
import {
  findActiveLine,
  parseSyncedLyrics,
  type Lyrics,
  type SyncedLyricLine,
} from "../utils/lyrics"
import IconButton from "./IconButton"
import WithTooltip from "./ToolTip"
import { Icon } from "./Icon"

type LineRefs = MutableRefObject<(HTMLButtonElement | null)[]>

type LyricsCardProps = {
  currentSong: any
  onStatusChange?: (status: { hasSynced: boolean; hasPlain: boolean }) => void
  onSeek?: (time: number) => void
  height?: number
}

const HEADER_HEIGHT = 52
const CLOSED_BODY_HEIGHT = 168
const DEFAULT_OPEN_BODY_HEIGHT = 390
const FOCUS_RATIO = 0.35

const PREVIEW_MASK = "linear-gradient(to bottom, black 55%, transparent 100%)"
const INLINE_MASK =
  "linear-gradient(to bottom, transparent 0%, black 14%, black 86%, transparent 100%)"
const PLAIN_MASK =
  "linear-gradient(to bottom, transparent 0%, black 8%, black 92%, transparent 100%)"

const previewOf = (synced: SyncedLyricLine[], plain: string | null) => {
  const source = synced.length
    ? synced.map((line) => line.text)
    : (plain ?? "").split("\n")

  return source
    .map((text) => text.trim())
    .filter(Boolean)
    .slice(0, 3)
}

const useLyricFollow = (activeIndex: number) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const lineRefs: LineRefs = useRef<(HTMLButtonElement | null)[]>([])
  const [following, setFollowing] = useState(true)

  useEffect(() => {
    if (!following) return
    const container = containerRef.current
    const line = lineRefs.current[activeIndex]
    if (!container || !line) return

    container.scrollTo({
      top: Math.max(0, line.offsetTop - container.clientHeight * FOCUS_RATIO),
      behavior: "smooth",
    })
  }, [activeIndex, following])

  const breakSync = useCallback(() => setFollowing(false), [])
  const resync = useCallback(() => setFollowing(true), [])

  return { containerRef, lineRefs, following, breakSync, resync }
}

const LyricLines = ({
  lines,
  activeIndex,
  lineRefs,
  onSeek,
}: {
  lines: SyncedLyricLine[]
  activeIndex: number
  lineRefs: LineRefs
  onSeek: (time: number) => void
}) => (
  <div className="flex flex-col items-start gap-1">
    {lines.map((line, index) => {
      const distance = Math.abs(index - activeIndex)
      const isActive = index === activeIndex
      const tone = isActive
        ? "text-white"
        : distance === 1
          ? `text-white/40`
          : "text-white/40"

      return (
        <button
          key={`${line.time}-${index}`}
          ref={(el) => {
            lineRefs.current[index] = el
          }}
          type="button"
          onClick={() => onSeek(line.time)}
          className={`my-1.5 w-full cursor-pointer text-left text-[26px] font-semibold tracking-tight leading-tight transition-all duration-300 ease-out hover:text-white hover:underline ${tone}`}
        >
          {line.text || "♪"}
        </button>
      )
    })}
  </div>
)

const SyncButton = ({
  onClick,
  className,
}: {
  onClick: () => void
  className: string
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`absolute left-1/2 flex -translate-x-1/2 cursor-pointer items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-black shadow-lg ${className}`}
  >
    <AudioLines />
    Sync
  </button>
)

const PreviewBody = ({
  lines,
  hasSynced,
  loading,
  onShowMore,
}: {
  lines: string[]
  loading: boolean
  hasSynced: boolean
  onShowMore: () => void
}) => (
  <div className="relative" style={{ height: CLOSED_BODY_HEIGHT }}>
    <div
      className="h-full overflow-hidden px-4 pt-1"
      style={{ maskImage: PREVIEW_MASK, WebkitMaskImage: PREVIEW_MASK }}
    >
      {loading && !lines.length ? (
        <p className="py-1 text-sm text-white/60">Loading lyrics…</p>
      ) : (
        lines.map((text, index) => (
          // text-xl leading-loose font-normal whitespace-pre-line text-white/90
          <p
            key={index}
            className={`line-clamp-1 py-1 text-white/80 ${hasSynced ? "text-2xl leading-snug font-bold tracking-tight" : "text-xl leading-loose"}`}
          >
            {text}
          </p>
        ))
      )}
    </div>

    <button
      type="button"
      onClick={onShowMore}
      className="absolute right-4 bottom-4 translate-y-2 cursor-pointer rounded-full bg-white px-4 py-2 text-sm font-semibold text-black opacity-0 shadow-lg transition-all duration-300 ease-out group-hover:translate-y-0 group-hover:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100 active:scale-97"
    >
      Show more
    </button>
  </div>
)

const InlineSynced = ({
  lines,
  height,
  onSeek,
}: {
  lines: SyncedLyricLine[]
  height: number
  onSeek?: (time: number) => void
}) => {
  const position = useProgressStore((s) => s.position)
  const activeIndex = useMemo(
    () => findActiveLine(lines, position),
    [lines, position]
  )
  const { containerRef, lineRefs, following, breakSync, resync } =
    useLyricFollow(activeIndex)

  useEffect(() => {
    resync()
  }, [activeIndex, resync])

  const seekLine = (time: number) => {
    onSeek?.(time)
    resync()
  }

  return (
    <div className="relative" style={{ height }}>
      <div
        ref={containerRef}
        onWheel={breakSync}
        onTouchMove={breakSync}
        className="relative h-full [scrollbar-width:none] overflow-y-auto px-4 pt-6 pb-40 [&::-webkit-scrollbar]:hidden"
        style={{ maskImage: INLINE_MASK, WebkitMaskImage: INLINE_MASK }}
      >
        <LyricLines
          lines={lines}
          activeIndex={activeIndex}
          lineRefs={lineRefs}
          onSeek={seekLine}
        />
      </div>

      {/* {!following && <SyncButton className="bottom-3" onClick={resync} />} */}
    </div>
  )
}

const InlinePlain = ({ text, height }: { text: string; height: number }) => (
  <div
    className="[scrollbar-width:none] overflow-y-auto px-4 py-4 [&::-webkit-scrollbar]:hidden"
    style={{ height, maskImage: PLAIN_MASK, WebkitMaskImage: PLAIN_MASK }}
  >
    <p className="text-left text-xl leading-loose font-normal whitespace-pre-line text-white/90">
      {text}
    </p>
  </div>
)

const LyricsCard = ({
  currentSong,
  onSeek,
  onStatusChange,
  height = DEFAULT_OPEN_BODY_HEIGHT,
}: LyricsCardProps) => {
  const dominantColor = useDominantColor(
    currentSong?.image?.[2]?.url,
    "#18181b"
  )
  const setFullscreenLyricsOpen = usePlayerStore(
    (s) => s.setFullscreenLyricsOpen
  )

  const [expanded, setExpanded] = useState(false)
  const [mode, setMode] = useState<"synced" | "plain">("synced")

  const { data: lyrics = null, isLoading } = useQuery<Lyrics | null>({
    queryKey: ["lyrics", currentSong?.id],
    queryFn: () =>
      getLyrics({
        trackName: currentSong.name,
        artistName: currentSong.artists?.primary?.[0]?.name,
        albumName: currentSong.album?.name,
        duration: currentSong.duration,
      }),
    enabled: !!currentSong?.id,
    staleTime: 24 * 60 * 60 * 1000,
    gcTime: 7 * 24 * 60 * 60 * 1000,
    retry: false,
    refetchOnWindowFocus: false,
  })

  const syncedRaw = lyrics?.syncedLyrics ?? null
  const plainText = lyrics?.plainLyrics ?? null

  const syncedLines = useMemo(
    () => (syncedRaw ? parseSyncedLyrics(syncedRaw) : []),
    [syncedRaw]
  )
  const previewLines = useMemo(
    () => previewOf(syncedLines, plainText),
    [syncedLines, plainText]
  )

  const openFullscreen = useCallback(
    () => setFullscreenLyricsOpen(true),
    [setFullscreenLyricsOpen]
  )

  const hasSynced = syncedLines.length > 0
  const hasPlain = !!plainText

  useEffect(() => {
    onStatusChange?.({ hasSynced, hasPlain })
  }, [hasSynced, hasPlain, onStatusChange])

  const effectiveMode: "synced" | "plain" =
    mode === "synced" && hasSynced ? "synced" : hasPlain ? "plain" : "synced"

  const useSynced = effectiveMode === "synced" && hasSynced

  if (!isLoading && !hasSynced && !hasPlain) return null

  const bodyHeight = expanded ? height : CLOSED_BODY_HEIGHT

  return (
    <div
      className="group relative w-full overflow-hidden rounded-lg transition-[height] duration-500 ease-in-out"
      style={{
        height: HEADER_HEIGHT + bodyHeight,
        background: dominantColor,
      }}
    >
      <div className="flex h-[52px] items-center justify-between gap-2 px-4">
        <span className="text-sm font-bold text-white">
          {expanded ? "Lyrics" : "Lyrics preview"}
        </span>

        {expanded && (
          <div className="gap- flex items-center opacity-0 transition-all group-hover:opacity-100">
            <WithTooltip text="Synced Lyrics">
              <IconButton
                disabled={!hasSynced}
                size="md"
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
                size="md"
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

            <div className="mx-1 h-5 w-[1] flex-1 bg-white/20" />

            <WithTooltip text="Open in cinema mode">
              <IconButton
                onClick={openFullscreen}
                size="md"
                icon={<Maximize2 size={18} />}
              />
            </WithTooltip>
          </div>
        )}
      </div>

      {expanded ? (
        useSynced ? (
          <InlineSynced lines={syncedLines} height={height} onSeek={onSeek} />
        ) : (
          <InlinePlain text={plainText ?? ""} height={height} />
        )
      ) : (
        <PreviewBody
          hasSynced={hasSynced}
          lines={previewLines}
          loading={isLoading}
          onShowMore={() => setExpanded(true)}
        />
      )}

      {expanded && (
        <button
          type="button"
          onClick={() => setExpanded(false)}
          className="absolute right-4 bottom-4 translate-y-5 cursor-pointer rounded-full bg-white px-4 py-2 text-sm font-semibold text-black opacity-0 shadow-lg transition-all duration-300 ease-out group-hover:translate-y-0 group-hover:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100 active:scale-97"
        >
          Show less
        </button>
      )}
    </div>
  )
}

export default LyricsCard
