"use client"

import { useEffect, useRef, useState } from "react"
import { Search, X } from "lucide-react"

const DURATION = 260

type ExpandableSearchProps = {
  size?: number
  position?: "start" | "center" | "end"
  value: string
  onChange: (text: string) => void
  onSubmit?: () => void
  placeholder?: string
  onExpandChange?: (open: boolean) => void
}

const ExpandableSearch = ({
  size = 40,
  position = "end",
  value,
  onChange,
  onSubmit,
  placeholder = "Search songs, artists, albums...",
  onExpandChange,
}: ExpandableSearchProps) => {
  const inputRef = useRef<HTMLInputElement>(null)
  const focusTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [open, setOpen] = useState(!!value)

  const SIZE = size

  useEffect(() => {
    return () => {
      if (focusTimer.current) clearTimeout(focusTimer.current)
    }
  }, [])

  const expand = () => {
    setOpen(true)
    onExpandChange?.(true)
    focusTimer.current = setTimeout(() => inputRef.current?.focus(), DURATION)
  }

  const collapse = () => {
    setOpen(false)
    onExpandChange?.(false)
    inputRef.current?.blur()
  }

  useEffect(() => {
    if (value && !open) {
      setOpen(true)
      onExpandChange?.(true)
    }
  }, [value])

  const handleIconPress = () => {
    if (open) onSubmit?.()
    else expand()
  }

  const handleClose = () => {
    if (value) {
      onChange("")
      inputRef.current?.focus()
    } else {
      collapse()
    }
  }

  const hintColor = "rgba(255,255,255,0.7)"

  return (
    <div
      className={`flex h-full w-full min-w-0 items-center justify-${position}`}
      style={{ height: SIZE }}
    >
      <div
        className="flex min-w-0 items-center overflow-hidden rounded-full bg-white/10 backdrop-blur-sm transition-[width] ease-out"
        style={{
          width: open ? "100%" : SIZE,
          height: SIZE,
          transitionDuration: `${DURATION}ms`,
        }}
      >
        <button
          type="button"
          onClick={handleIconPress}
          aria-label={open ? "Search" : "Open search"}
          className="flex shrink-0 cursor-pointer items-center justify-center"
          style={{ width: SIZE, height: SIZE }}
        >
          <Search size={20} className="text-foreground" />
        </button>

        <div
          className="flex min-w-0 flex-1 items-center transition-opacity ease-out"
          style={{
            opacity: open ? 1 : 0,
            pointerEvents: open ? "auto" : "none",
            transitionDuration: `${DURATION}ms`,
          }}
        >
          <input
            ref={inputRef}
            type="text"
            role="searchbox"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") onSubmit?.()
            }}
            onBlur={() => {
              if (!value) collapse()
            }}
            placeholder={placeholder}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            className="w-full min-w-0 flex-1 bg-transparent p-0 text-foreground outline-none [&::-webkit-search-cancel-button]:hidden"
            style={{ height: SIZE }}
          />

          <button
            type="button"
            onClick={handleClose}
            aria-label="Clear search"
            className="flex shrink-0 cursor-pointer items-center justify-center"
            style={{ width: SIZE, height: SIZE }}
          >
            <X size={18} style={{ color: hintColor }} />
          </button>
        </div>
      </div>
    </div>
  )
}

export default ExpandableSearch
