"use client"

import { usePlayer } from "../hooks/usePlayer"
import { useLibrary } from "../hooks/useLibrary"
import { useDownload } from "../hooks/useDownload"
import { Icon } from "./Icon"
import {
  Pause,
  PauseCircle,
  PlayArrow,
  PlayCircle,
  Repeat,
  RepeatOne,
  SkipNext,
  SkipPrevious,
  VolumeOff,
  VolumeUp,
} from "@mui/icons-material"
import { SafeImage } from "./SafeImage"
import Slider from "@mui/material/Slider"
import { RepeatMode, usePlayerStore } from "../store/usePlayerStore"
import { formatDuration } from "../utils/formatDuration"
import { useProgressStore } from "../store/useProgressStore"
import React, { useMemo } from "react"
import Link from "next/link"
import { getArtists } from "./Songs"
import { useRouter } from "next/navigation"
import { Shuffle } from "lucide-react"
import IconButton from "./IconButton"
import WithTooltip from "./ToolTip"
import { Button } from "panelui-web"

const BottomPlayer = () => {
  const {
    currentSong,
    activeItem,
    shuffle,
    toggleShuffle,
    cycleRepeat,
    queue,
    activeIndex,
    repeat,
  } = usePlayer()

  const hasPreviousSong = activeIndex > 0
  const hasNextSong = activeIndex < queue.length - 1

  const canPrev =
    !!currentSong &&
    (hasPreviousSong || (repeat === RepeatMode.All && queue.length > 1))

  const canNext =
    !!currentSong &&
    (hasNextSong || (repeat === RepeatMode.All && queue.length > 1))

  const canShuffle = !!currentSong && queue.length > 1
  const canRepeat = !!currentSong

  const open = usePlayerStore((s) => s.fullscreenLyricsOpen)
  const setOpen = usePlayerStore((s) => s.setFullscreenLyricsOpen)
  const playing = usePlayerStore((s) => s.playing)
  const position = useProgressStore((s) => s.position)
  const duration = useProgressStore((s) => s.duration)
  const { queueOpen, setQueueOpen, rightbarCollapse, setRightbarCollapse } =
    usePlayerStore()
  const togglePlayPause = usePlayerStore((s) => s.togglePlayPause)
  const next = usePlayerStore((s) => s.next)
  const previous = usePlayerStore((s) => s.previous)
  const seekTo = usePlayerStore((s) => s.seekTo)
  const volume = usePlayerStore((s) => s.volume)
  const setVolume = usePlayerStore((s) => s.setVolume)

  const { addSong, removeSong, isInLibrary } = useLibrary()
  const { downloadSong } = useDownload()
  const router = useRouter()

  const isSongInLibrary = isInLibrary("song", currentSong?.id)

  const artists = useMemo(() => getArtists(currentSong), [currentSong])

  const subtitle = useMemo(() => {
    return (
      artists
        .map((artist: any) => artist?.name)
        .filter(Boolean)
        .join(", ") ||
      currentSong?.primaryArtists ||
      (typeof currentSong?.artist === "string"
        ? currentSong.artist
        : undefined) ||
      "Unknown artist"
    )
  }, [currentSong, artists])

  const toggleLiked = () => {
    if (isSongInLibrary) removeSong(currentSong.id)
    else addSong(currentSong)
  }

  const handleSeek = (value: number | number[]) => {
    seekTo(Array.isArray(value) ? value[0] : value)
  }

  const hasValidSong = Boolean(
    currentSong &&
    (activeItem?.url || currentSong.downloadUrl?.some((d: any) => d?.url))
  )

  if (!hasValidSong) return null

  return (
    <div>
      <div className="hidden grid-cols-3 p-3.5 px-4 transition-all lg:grid">
        <div className="flex items-center gap-4">
          <SafeImage
            name="bottom player"
            uri={activeItem?.artwork}
            className="size-14 rounded-sm object-cover transition-transform duration-300"
          />
          <div className="max-w-md">
            <h1
              onClick={() => router.push(`/track/${currentSong?.id}`)}
              className="cursor-pointer truncate text-sm hover:underline"
            >
              {currentSong?.name}
            </h1>
            <p className="truncate text-xs text-neutral-400 group-hover:text-white">
              {artists.length > 0
                ? artists.map((artist: any, idx: number) => (
                    <React.Fragment key={artist?.id ?? idx}>
                      {idx > 0 && ", "}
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
                : subtitle}
            </p>
          </div>
          <WithTooltip
            text={
              isSongInLibrary ? "Remove from Liked Songs" : "Add to Liked Songs"
            }
          >
            <IconButton
              size="lg"
              icon={
                isSongInLibrary ? (
                  <Icon
                    filled
                    name="check_circle"
                    size={22}
                    className="text-primary"
                  />
                ) : (
                  <Icon
                    name="add_circle"
                    size={22}
                    className="text-muted-foreground"
                  />
                )
              }
              onClick={toggleLiked}
            />
          </WithTooltip>
        </div>

        <div className="flex w-full flex-col items-center justify-between gap-1">
          <div className="flex items-center gap-3">
            <WithTooltip
              text={
                shuffle
                  ? `Disable Shuffle for ${currentSong?.name}`
                  : `Enable Shuffle for ${currentSong?.name}`
              }
            >
              <IconButton
                disabled={!canShuffle}
                onClick={toggleShuffle}
                size="sm"
                icon={
                  <Shuffle
                    className={shuffle ? "text-primary!" : ""}
                    size={18}
                  />
                }
              />
            </WithTooltip>

            <div className="flex items-center gap-5">
              <WithTooltip text="Previous">
                <IconButton
                  disabled={!canPrev}
                  onClick={previous}
                  size="sm"
                  icon={<SkipPrevious sx={{ fontSize: 30 }} />}
                />
              </WithTooltip>

              <WithTooltip text={playing ? "Pause" : "Play"}>
                <IconButton
                  hoverable={false}
                  onClick={togglePlayPause}
                  size="sm"
                  icon={
                    playing ? (
                      <PauseCircle sx={{ fontSize: 37 }} />
                    ) : (
                      <PlayCircle sx={{ fontSize: 37 }} />
                    )
                  }
                />
              </WithTooltip>

              <WithTooltip text="Next">
                <IconButton
                  disabled={!canNext}
                  onClick={next}
                  size="sm"
                  icon={<SkipNext sx={{ fontSize: 30 }} />}
                />
              </WithTooltip>
            </div>

            <WithTooltip
              text={
                repeat === RepeatMode.One
                  ? "Disable repeat"
                  : repeat === RepeatMode.All
                    ? "Enable repeat one"
                    : "Enable repeat"
              }
            >
              <IconButton
                disabled={!canRepeat}
                onClick={cycleRepeat}
                size="sm"
                icon={
                  repeat === RepeatMode.One ? (
                    <RepeatOne className="text-primary" sx={{ fontSize: 20 }} />
                  ) : (
                    <Repeat
                      className={`${repeat === RepeatMode.All ? "text-primary" : ""}`}
                      sx={{ fontSize: 20 }}
                    />
                  )
                }
              />
            </WithTooltip>
          </div>

          <div className="flex w-full items-center gap-4">
            <span className="text-xs text-muted-foreground">
              {formatDuration(position)}
            </span>
            <Slider
              size="small"
              value={position}
              max={duration || 1}
              onChange={(e, value) => handleSeek(value)}
              aria-label="Progress"
              sx={{
                color: "#fff",
                "& .MuiSlider-thumb": {
                  opacity: 0,
                  transition: "opacity 0.3s ease",
                },
                "&:hover .MuiSlider-thumb": {
                  opacity: 1,
                  color: "#00EE9F",
                },
                "& .MuiSlider-track": {
                  height: 3.5,
                  transition: "background-color 0.1s",
                },
                "&:hover .MuiSlider-track": {
                  backgroundColor: "#00EE9F",
                },
                "& .MuiSlider-rail": {
                  height: 3.5,
                  opacity: 0.3,
                },
              }}
            />
            <span className="text-xs text-muted-foreground">
              {formatDuration(duration)}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3">
          <WithTooltip text="Queue">
            <IconButton
              size="sm"
              onClick={() => {
                if (open) {
                  setOpen(false)
                  setRightbarCollapse(false)
                  setQueueOpen(true)
                  return
                }
                if (rightbarCollapse) {
                  setRightbarCollapse(false)
                  setQueueOpen(true)
                  return
                }
                setQueueOpen(!queueOpen)
              }}
              icon={
                <Icon
                  name="queue_music"
                  className={`${queueOpen ? "text-primary" : ""}`}
                  size={22}
                />
              }
            />
          </WithTooltip>

          <WithTooltip text={`Download ${currentSong?.name}`}>
            <IconButton
              size="sm"
              onClick={() => downloadSong(currentSong)}
              icon={<Icon name="download" size={22} />}
            />
          </WithTooltip>

          <div className="flex items-center justify-end gap-2">
            <WithTooltip text={volume > 0 ? "Mute" : "Unmute"}>
              <IconButton
                size="sm"
                onClick={() => setVolume(volume > 0 ? 0 : 1)}
                icon={
                  volume === 0 ? (
                    <VolumeOff sx={{ fontSize: 22 }} />
                  ) : (
                    <VolumeUp sx={{ fontSize: 22 }} />
                  )
                }
              />
            </WithTooltip>

            <div className="w-28">
              <Slider
                className="mt-2"
                valueLabelDisplay="auto"
                size="small"
                defaultValue={90}
                value={Math.round(volume * 100)}
                onChange={(e, value: number | number[]) =>
                  setVolume((Array.isArray(value) ? value[0] : value) / 100)
                }
                sx={{
                  color: "#fff",
                  "& .MuiSlider-thumb": {
                    opacity: 0,
                    transition: "opacity 0.3s ease",
                  },
                  "&:hover .MuiSlider-thumb": {
                    opacity: 1,
                    color: "#00EE9F",
                  },
                  "& .MuiSlider-track": {
                    height: 3.5,
                    transition: "background-color 0.1s",
                  },
                  "&:hover .MuiSlider-track": {
                    backgroundColor: "#00EE9F",
                  },
                  "& .MuiSlider-rail": {
                    height: 3.5,
                    opacity: 0.3,
                  },
                }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 p-2 lg:hidden">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <SafeImage
            name="bottom player"
            uri={activeItem?.artwork}
            className="size-12 shrink-0 rounded-sm object-cover transition-transform duration-300"
          />

          <div className="min-w-0 flex-1">
            <h1
              onClick={() => {
                if (!currentSong?.id) return
                router.push(`/track/${currentSong.id}`)
              }}
              className="cursor-pointer truncate text-base hover:underline"
            >
              {currentSong?.name}
            </h1>

            <p className="truncate text-sm text-neutral-400 hover:text-white">
              {artists.length > 0
                ? artists.map((artist: any, idx: number) => (
                    <React.Fragment key={artist?.id ?? idx}>
                      {idx > 0 && ", "}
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
                : subtitle}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 pr-2">
          <IconButton
            size="lg"
            icon={
              isSongInLibrary ? (
                <Icon
                  filled
                  name="check_circle"
                  size={28}
                  className="text-primary"
                />
              ) : (
                <Icon
                  name="add_circle"
                  size={28}
                  className="text-muted-foreground"
                />
              )
            }
            onClick={toggleLiked}
          />

          <Button variant="ghost" size="icon-sm" onClick={togglePlayPause}>
            {playing ? (
              <Pause sx={{ fontSize: 32 }} />
            ) : (
              <PlayArrow sx={{ fontSize: 32 }} />
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}

export default BottomPlayer
