"use client"

import { useEffect, useRef, useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import { ArrowDown, ArrowUp, ClockFading, Search, X } from "lucide-react"
import { useSearchHistory } from "../hooks/useSearchHistory"
import { Icon } from "./Icon"
import { Button, ScrollArea } from "panelui-web"
import { usePlayerStore } from "../store/usePlayerStore"
import WithTooltip from "./ToolTip"

export default function Searchbar() {
  const { setFullscreenLyricsOpen, fullscreenLyricsOpen } = usePlayerStore()
  const router = useRouter()
  const path = usePathname()

  const segments = path.split("/")

  const query =
    segments.length >= 3 && segments[1] === "search"
      ? decodeURIComponent(segments[2])
      : ""

  const isSearch = path === "/search"
  const [activeIndex, setActiveIndex] = useState(-1)

  const { addToHistory, history, removeFromHistory, clearHistory } =
    useSearchHistory()

  const [inputValue, setInputValue] = useState(query)
  const [open, setOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        inputRef.current?.focus()
        inputRef.current?.select()
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  useEffect(() => {
    setInputValue(query)
  }, [query])

  const commitSearch = (value: string) => {
    const next = value.trim()
    if (!next) return

    addToHistory(next)
    setInputValue(next)
    setOpen(false)
    inputRef.current?.blur()

    router.push(`/search/${encodeURIComponent(next)}/all`)
  }

  const trimmedInput = inputValue.trim().toLowerCase()

  const filteredHistory = trimmedInput
    ? (history ?? []).filter((item: string) =>
        item.toLowerCase().includes(trimmedInput)
      )
    : (history ?? [])

  const showDropdown = open && filteredHistory.length > 0

  useEffect(() => {
    setActiveIndex(-1)
  }, [open, filteredHistory.length, trimmedInput])

  useEffect(() => {
    setActiveIndex(-1)
  }, [open, history?.length])

  return (
    <div className="relative w-full">
      <div className="focus-within:bg- group flex h-11.5 w-full items-center gap-3 rounded-full border border-transparent bg-muted/80 px-4 transition-all duration-300 focus-within:border-white/15 hover:border-white/15 hover:bg-muted">
        <Search
          size={22}
          className="shrink-0 text-neutral-400 transition-all duration-300 group-hover:text-neutral-100"
        />

        <input
          ref={inputRef}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              if (!showDropdown) return
              e.preventDefault()
              setActiveIndex((i) => (i + 1) % filteredHistory.length)
              return
            }

            if (e.key === "ArrowUp") {
              if (!showDropdown) return
              e.preventDefault()
              setActiveIndex((i) =>
                i <= 0 ? filteredHistory.length - 1 : i - 1
              )
              return
            }

            if (e.key === "Enter") {
              e.preventDefault()
              if (showDropdown && activeIndex >= 0) {
                commitSearch(filteredHistory[activeIndex])
              } else {
                commitSearch(inputValue)
              }
              return
            }

            if (e.key === "Escape") {
              if (showDropdown && activeIndex >= 0) {
                setActiveIndex(-1)
              } else {
                inputRef.current?.blur()
              }
            }
          }}
          placeholder="What do you want to play?"
          aria-label="Search"
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent text-base text-white placeholder-neutral-400 outline-none"
        />

        {!open && !inputValue && (
          <div className="flex items-center gap-1 opacity-0 transition-all duration-300 group-hover:opacity-100">
            <kbd className="hidden shrink-0 rounded border border-neutral-500 px-1.5 text-base text-neutral-400 md:inline-block">
              Ctrl
            </kbd>
            <kbd className="hidden shrink-0 rounded border border-neutral-500 px-1.5 text-base text-neutral-400 md:inline-block">
              K
            </kbd>
          </div>
        )}

        {inputValue && (
          <button
            type="button"
            aria-label="Clear search"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setInputValue("")}
            className="shrink-0 cursor-pointer text-neutral-400 hover:text-white"
          >
            <X size={18} />
          </button>
        )}

        <WithTooltip text="Browse">
          <div className="ml-1 flex h-6 shrink-0 items-center border-l border-neutral-500 pl-3">
            <Icon
              onClick={() => router.push("/search")}
              filled={isSearch}
              name="explore"
              className={`${isSearch ? "text-white" : "text-neutral-400"} cursor-pointer transition-all active:scale-95`}
            />
          </div>
        </WithTooltip>
      </div>

      {showDropdown && (
        <div className="absolute top-full right-0 left-0 z-999 mt-2 overflow-hidden rounded-lg bg-muted p-2 shadow-lg shadow-neutral-900">
          <div className="flex w-full items-center justify-between px-3">
            <p className="pt-2 pb-1 text-base font-semibold text-white/90">
              Recent searches
            </p>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <div className="flex items-center gap-1 rounded-sm border p-1 pe-2">
                <ArrowUp size={16} /> Up
              </div>
              <div className="flex items-center gap-1 rounded-sm border p-1 pe-2">
                <ArrowDown size={16} /> Down
              </div>
            </div>
          </div>

          <ScrollArea gutter className="m-1 max-h-80">
            {filteredHistory.map((item: string, idx: number) => (
              <li
                key={`${item}-${idx}`}
                onMouseDown={(e) => {
                  e.preventDefault()
                  commitSearch(item)
                }}
                className={`group flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 ${
                  idx === activeIndex ? "bg-white/15" : "hover:bg-white/10"
                }`}
              >
                <ClockFading size={16} className="shrink-0 text-neutral-400" />
                <span className="min-w-0 flex-1 truncate text-base text-neutral-200">
                  {item}
                </span>
                <button
                  type="button"
                  aria-label={`Remove ${item} from recent searches`}
                  onMouseDown={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    removeFromHistory(item)
                  }}
                  className="shrink-0 cursor-pointer text-neutral-500 opacity-0 group-hover:opacity-100 hover:text-white"
                >
                  <X size={16} />
                </button>
              </li>
            ))}
          </ScrollArea>

          <div className="mt-2 p-1">
            <Button
              variant="outline"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => clearHistory()}
              size="sm"
              className="rounded-full"
            >
              Clear recent searches
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
