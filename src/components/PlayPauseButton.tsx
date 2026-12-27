"use client"

import type { MouseEvent } from "react"
import { Pause, PlayArrow } from "@mui/icons-material"

type Props = {
  primary?: boolean
  playing: boolean
  onToggle: (e: MouseEvent<HTMLButtonElement>) => void
  size?: number
  iconSize?: number
  disabled?: boolean
  label?: string
  className?: string
}

const PlayPauseButton = ({
  primary = true,
  playing,
  onToggle,
  size = 56,
  iconSize,
  disabled = false,
  label,
  className = "",
}: Props) => {
  const Icon = playing ? Pause : PlayArrow
  const computedIconSize = iconSize ?? Math.round(size * 0.56)

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation()
    if (!disabled) onToggle(e)
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled}
      aria-label={label ?? (playing ? "Pause" : "Play")}
      style={{ width: size, height: size }}
      className={`flex shrink-0 items-center justify-center rounded-full bg-primary leading-none text-black transition-all active:scale-97 disabled:cursor-not-allowed disabled:opacity-40 ${
        disabled ? "" : "cursor-pointer"
      } ${className}`}
    >
      <Icon
        sx={{ fontSize: computedIconSize }}
        fill="currentColor"
        strokeWidth={0}
        className={`block shrink-0 ${playing ? "" : ""}`}
      />
    </button>
  )
}

export default PlayPauseButton
