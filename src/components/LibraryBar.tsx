"use client"

import { useEffect, useRef, useState } from "react"
import { useLibrary } from "../hooks/useLibrary"
import { useRouter } from "next/navigation"
import {
  ArrowDownUp,
  Library,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  X,
} from "lucide-react"
import { Button, ScrollArea } from "panelui-web"
import { Menu } from "@/components/panelui/menu"
import LibraryItem from "./LibraryItem"
import useMyPlaylist from "../hooks/useMyPlaylist"
import useUser from "../hooks/useUser"
import CreateMyPlaylistDialog from "./CreateMyPlaylistDialog"
import ExpandableSearch from "./ExpandableSearch"
import { useRecentStore } from "../store/useRecentStore"
import EmptyView from "./EmptyView"
import WithTooltip from "./ToolTip"
import { usePlayStatsStore } from "../store/usePlayStatsStore"

const MIN_WIDTH = 280
const MAX_WIDTH = 420
const DEFAULT_WIDTH = 420
const COLLAPSED_WIDTH = 80
const COLLAPSE_THRESHOLD = MIN_WIDTH - 40
const EXPAND_THRESHOLD = MIN_WIDTH

const clampWidth = (v: number) => Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, v))

const tabs = [
  { label: "Artists", value: "artists" },
  { label: "Albums", value: "albums" },
  { label: "Playlists", value: "playlists" },
]

type SortKey = "recents" | "added" | "alpha"

const sortOptions: { label: string; value: SortKey }[] = [
  { label: "Recents", value: "recents" },
  { label: "Recently Added", value: "added" },
  { label: "Alphabetical", value: "alpha" },
]

const nameOf = (item: any) =>
  String(item?.data?.name ?? item?.data?.title ?? "")

const getImage = (item: any) => item?.data?.image?.[2]?.url ?? item?.data?.image

const Tabs = ({
  activeTab,
  setActiveTab,
}: {
  activeTab: string
  setActiveTab: (tab: string) => void
}) => {
  const activeLabel =
    tabs.find((t) => t.value === activeTab)?.label ?? activeTab

  return (
    <ScrollArea orientation="horizontal" className="w-full min-w-0">
      <div className="flex w-max min-w-full items-center gap-2">
        {activeTab ? (
          <>
            <button
              type="button"
              onClick={() => setActiveTab("")}
              aria-label="Clear filter"
              className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/15"
            >
              <X size={16} />
            </button>

            <span className="shrink-0 rounded-full bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground">
              {activeLabel}
            </span>
          </>
        ) : (
          tabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setActiveTab(tab.value)}
              className="shrink-0 cursor-pointer rounded-full bg-white/10 px-3 py-1.5 text-sm text-white transition-colors hover:bg-white/15"
            >
              {tab.label}
            </button>
          ))
        )}
      </div>
    </ScrollArea>
  )
}

export const normalizePlaylist = (playlist: any, type = "my-playlist") => {
  return {
    id: playlist._id,
    type: type,
    success: true,
    addedAt: new Date(playlist.createdAt).getTime(),

    data: {
      id: playlist._id,
      name: playlist.name,
      title: playlist.name,
      image: playlist.coverImage
        ? [
            { url: playlist.coverImage },
            { url: playlist.coverImage },
            { url: playlist.coverImage },
          ]
        : [],
      songs: playlist.songs ?? [],
      songCount: playlist.songs?.length ?? 0,
      type: type,
      description: "",
      explicitContent: false,
      language: "",
      playCount: null,
      year: null,
      artists: [],
      url: "",
    },
  }
}

const LibraryBar = () => {
  const { user } = useUser()
  const { libraryItems, isLoading } = useLibrary()
  const { myPlaylists } = useMyPlaylist()
  const recents = useRecentStore((s) => s.recents)
  const router = useRouter()

  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [sortBy, setSortBy] = useState<SortKey>("recents")
  const [openCreateDialog, setOpenCreateDialog] = useState(false)
  const [activeTab, setActiveTab] = useState("")
  const [isLibraryCollapsed, setIsLibraryCollapsed] = useState(false)

  const stats = usePlayStatsStore((s) => s.stats)

  const lastPlayedAt = (item: any) => {
    const id = String(item?.data?.id ?? item?.id ?? "")
    if (!id) return 0
    const stat =
      stats[`${item.type}:${id}`] ??
      stats[`my-playlist:${id}`] ??
      stats[`playlist:${id}`]
    return stat?.lastClickedAt ?? 0
  }

  const activeSortLabel =
    sortOptions.find((o) => o.value === sortBy)?.label ?? "Sort by"

  const recentRank = (item: any) => {
    const id = String(item?.data?.id ?? item?.id ?? "")
    if (!id) return -1
    return recents.findIndex(
      (r: any) => String(r?.id ?? r?.data?.id ?? r?.data?._id ?? "") === id
    )
  }

  const normalizedMyPlaylists = (myPlaylists ?? []).map((item: any) =>
    normalizePlaylist(item, "my-playlist")
  )

  const items: any[] = [...(libraryItems ?? []), ...normalizedMyPlaylists]

  const songs = items.filter((item) => item.type === "song")

  const query = searchQuery.trim().toLowerCase()

  const filterByName = (list: any[]) =>
    list.filter((item) => nameOf(item).toLowerCase().includes(query))

  const collections = items
    .filter(
      (item) =>
        ["artist", "album", "playlist", "my-playlist"].includes(item.type) &&
        !!item?.data
    )
    .sort((a, b) => {
      if (sortBy === "alpha") return nameOf(a).localeCompare(nameOf(b))

      if (sortBy === "recents") {
        const pa = lastPlayedAt(a)
        const pb = lastPlayedAt(b)
        if (pa !== pb) return pb - pa
      }

      return (b.addedAt ?? 0) - (a.addedAt ?? 0)
    })

  const tabKey = activeTab.toLowerCase()

  const showLiked = tabKey === "" && songs?.length > 0

  const filteredCollections = collections.filter((item) => {
    if (tabKey === "") return true
    if (tabKey === "artists") return item.type === "artist"
    if (tabKey === "albums") return item.type === "album"

    return ["playlist", "my-playlist"].includes(item.type)
  })

  const collectionList = query
    ? filterByName(filteredCollections)
    : filteredCollections

  const labelOf = (type: string) => {
    if (type === "artist") return "Artist"
    if (type === "album") return "Album"
    if (type === "playlist") return "Playlist"
    if (type === "my-playlist") return "my-playlist"

    return type
  }
  const [width, setWidth] = useState(DEFAULT_WIDTH)
  const [isResizing, setIsResizing] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isResizing) return
    const panel = panelRef.current
    if (!panel) return

    let collapsed = isLibraryCollapsed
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
      const raw = e.clientX - panel.getBoundingClientRect().left

      if (collapsed) {
        if (raw >= EXPAND_THRESHOLD) {
          collapsed = false
          latest = clampWidth(raw)
          setIsLibraryCollapsed(false)
          setWidth(latest)
          schedule()
        }
        return
      }

      if (raw < COLLAPSE_THRESHOLD) {
        collapsed = true
        cancel()
        setIsLibraryCollapsed(true)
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
  const isEmpty = !isLoading && songs.length === 0 && collections.length === 0

  return (
    <div
      ref={panelRef}
      style={{ width: isLibraryCollapsed ? COLLAPSED_WIDTH : width }}
      className={`relative lg:flex hidden h-full shrink-0 flex-col overflow-hidden rounded-lg bg-secondary select-none ${
        isResizing ? "" : "transition-[width] duration-200 ease-in-out"
      }`}
    >
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize library"
        onMouseDown={(e) => {
          e.preventDefault()
          setIsResizing(true)
        }}
        onDoubleClick={() => {
          setIsLibraryCollapsed(!isLibraryCollapsed)
          setWidth(DEFAULT_WIDTH)
        }}
        className="absolute top-0 right-0 z-20 h-full w-1 cursor-col-resize hover:bg-white/40 active:bg-white/50"
      />

      <div
        className={`flex h-full min-h-0 w-full flex-col gap-3 ${
          isLibraryCollapsed ? "p-2" : "p-3"
        }`}
      >
        {/* Header */}
        <div
          className={`flex w-full shrink-0 items-center ${
            isLibraryCollapsed ? "justify-center" : "px-1"
          }`}
        >
          {isLibraryCollapsed ? (
            <div className="flex shrink-0 flex-col items-center gap-7 pt-6">
              <div className="group relative flex shrink-0 cursor-pointer items-center justify-center">
                <Library
                  size={25}
                  onClick={() => setIsLibraryCollapsed(false)}
                  className="absolute text-neutral-400 transition-opacity duration-200 group-hover:opacity-0"
                />

                <WithTooltip text="Expand Your Library">
                  <PanelLeftOpen
                    size={25}
                    onClick={() => setIsLibraryCollapsed(false)}
                    className="absolute text-neutral-400 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                  />
                </WithTooltip>
              </div>

              <WithTooltip text="Create a new Playlist" side="right">
                <Button
                  onClick={() => setOpenCreateDialog(true)}
                  size="icon"
                  variant="ghost"
                  className="shrink-0 rounded-full bg-white/10! p-0 hover:bg-white/15! hover:text-white!"
                >
                  <Plus size={16} />
                </Button>
              </WithTooltip>
            </div>
          ) : (
            <div className="group/header flex h-full w-full min-w-0 items-center gap-3 pt-1">
              <div className="flex w-0 shrink-0 items-center justify-center overflow-hidden opacity-0 transition-all duration-200 group-hover/header:mr-1 group-hover/header:w-5 group-hover/header:opacity-100">
                <WithTooltip text="Collapse Your Library">
                  <PanelLeftClose
                    size={20}
                    onClick={() => setIsLibraryCollapsed(true)}
                    className="shrink-0 cursor-pointer text-neutral-400 hover:text-white"
                  />
                </WithTooltip>
              </div>

              <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
                <WithTooltip text="Collapse Your Library">
                  <span
                    onClick={() => setIsLibraryCollapsed(true)}
                    className="-ms-2 cursor-pointer truncate font-semibold whitespace-nowrap"
                  >
                    Your Library
                  </span>
                </WithTooltip>

                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    onClick={() => setOpenCreateDialog(true)}
                    size="sm"
                    variant="ghost"
                    className="shrink-0 rounded-full bg-white/10! hover:bg-white/15! hover:text-white!"
                  >
                    <Plus size={16} />
                    New Playlist
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>

        {!isLibraryCollapsed && (
          <>
            <div className="grid shrink-0 grid-rows-[1fr] transition-all duration-200">
              <div className="min-h-0 overflow-hidden">
                <div className="flex min-w-0 items-center gap-2 px-1">
                  <div className="min-w-0 flex-1">
                    <Tabs activeTab={activeTab} setActiveTab={setActiveTab} />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-5 px-1">
              <WithTooltip text="Search in Your Library" show={!searchOpen}>
                <div
                  className={`shrink-0 transition-[width] duration-200 ease-out ${
                    searchOpen ? "flex-1" : "w-10"
                  }`}
                >
                  <ExpandableSearch
                    position="start"
                    size={35}
                    value={searchQuery}
                    onChange={setSearchQuery}
                    onExpandChange={setSearchOpen}
                  />
                </div>
              </WithTooltip>
              <Menu>
                <Menu.Trigger
                  render={
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label="Sort by"
                      className="shrink-0 p-0! text-muted-foreground! hover:bg-transparent! hover:text-white!"
                    />
                  }
                >
                  {activeSortLabel} <ArrowDownUp size={16} />
                </Menu.Trigger>
                <Menu.Content className="w-48">
                  <Menu.Group>
                    <Menu.GroupLabel>Sort by</Menu.GroupLabel>
                    <Menu.RadioGroup
                      value={sortBy}
                      onValueChange={(v) => setSortBy(v as SortKey)}
                    >
                      {sortOptions.map((option) => (
                        <Menu.RadioItem key={option.value} value={option.value}>
                          {option.label}
                        </Menu.RadioItem>
                      ))}
                    </Menu.RadioGroup>
                  </Menu.Group>
                </Menu.Content>
              </Menu>
            </div>
          </>
        )}

        {/* Library Content */}
        <ScrollArea
          fade
          className="-mx-1 min-h-0 w-full min-w-0 flex-1 scrollbar-none overflow-y-auto"
        >
          <div
            className={`flex min-w-0 flex-col ${
              isLibraryCollapsed ? "items-center" : "pr-1"
            }`}
          >
            {showLiked && (
              <LibraryItem
                item={{
                  id: "liked-songs",
                  type: "liked-songs",
                  data: {
                    name: "Liked Songs",
                    songs,
                  },
                }}
                isLibraryCollapsed={isLibraryCollapsed}
                type="liked-songs"
                extra={`${songs.length} ${
                  songs.length === 1 ? "song" : "songs"
                }`}
                name="Liked Songs"
                localImage="/assets/images/lb3.png"
                onClick={() => router.push("/playlist/liked-songs")}
              />
            )}

            {collectionList.map((item) => (
              <LibraryItem
                item={item}
                isLibraryCollapsed={isLibraryCollapsed}
                key={`${item.type}-${item.id}`}
                type={labelOf(item.type)}
                name={item?.data?.name ?? item?.data?.title}
                uri={getImage(item)}
                extra={
                  item.type === "my-playlist"
                    ? `${user?.username ?? ""} • ${
                        (item?.data?.songCount ??
                          item?.data?.songs?.length ??
                          0) === 0
                          ? "No songs yet"
                          : `${item?.data?.songCount ?? item?.data?.songs?.length} ${
                              (item?.data?.songCount ??
                                item?.data?.songs?.length) > 1
                                ? "songs"
                                : "song"
                            }`
                      }`
                    : item.type === "album"
                      ? (item?.data?.artists?.primary?.[0].name ??
                        item?.data?.artists?.all?.[0].name ??
                        "")
                      : ""
                }
                onClick={() => {
                  const id = item?.data?.id
                  if (!id) return

                  router.push(
                    `/${item.type === "my-playlist" ? "playlist" : item.type}/${encodeURIComponent(String(id))}`
                  )
                }}
              />
            ))}

            {!isLoading &&
              (isEmpty || (filteredCollections.length === 0 && !showLiked)) && (
                <div className="mx-auto max-w-xs">
                  <EmptyView
                    title="Your library is empty"
                    description="Add songs, artists, albums, or
                  playlists to see them here"
                  />
                </div>
              )}
          </div>
        </ScrollArea>
      </div>

      <CreateMyPlaylistDialog
        open={openCreateDialog}
        onOpenChange={setOpenCreateDialog}
      />
    </div>
  )
}

export default LibraryBar
