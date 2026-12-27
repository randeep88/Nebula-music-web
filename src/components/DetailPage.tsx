"use client"

import {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import Link from "next/link"
import { Clock, Shuffle } from "lucide-react"
import { Button, ScrollArea, Spinner } from "panelui-web"
import { PauseCircle, PlayCircle } from "@mui/icons-material"
import { QueryClient, useQuery } from "@tanstack/react-query"
import { useHorizontalScroll } from "@/src/hooks/useHorizontalScroll"
import { usePlayerStore } from "@/src/store/usePlayerStore"
import { SafeImage } from "./SafeImage"
import { Icon } from "./Icon"
import { Empty } from "./EmptyView"
import Songs from "./Songs"
import MediaCard from "./MediaCard"
import ExpandableSearch from "./ExpandableSearch"
import { formatDurationTime } from "../utils/formatDuration"
import { getPlaylistTracks } from "../hooks/usePlaylistData"
import { getAlbumTracks } from "../hooks/useAlbumData"
import { getArtistTracks } from "../hooks/useArtistData"
import useSuggestedSongs from "../hooks/useSuggestedSongs"
import { useDominantColor } from "../hooks/useDominantColor"
import { getLyrics } from "../services/lyrics"
import EditPlaylistDialog from "./EditPlaylistDialog"
import TiltImageDialog from "./TiltImageDialog"
import SongOptionsSheet from "./SongOptionsSheet"
import MediaOptionsSheet from "./MediaOptionsSheet"
import { Lyrics } from "../utils/lyrics"
import WithTooltip from "./ToolTip"
import PlayPauseButton from "./PlayPauseButton"
import { useDownload } from "../hooks/useDownload"
import AppToast from "./Toast"
import IconButton from "./IconButton"
import { UniversalMediaType, useUniversalPlay } from "../hooks/useUniversalPlay"
import DownloadConfirmDialog from "./DownloadConfirmDialog"

type SongRowProps = {
  isAlbum?: boolean
  isArtist?: boolean
  showAddButton?: boolean
  showAddedToLiked?: boolean
  playlistId?: string
  showRemoveFromPlaylist?: boolean
}

export type DetailSection = {
  title: string
  type: "album" | "artist" | "playlist"
  data: any[]
  onPressItem?: (item: any) => void
  onPressShowAll?: () => void
}

type Props = {
  playlist?: any
  showMore?: boolean
  album?: any
  id?: string
  showAlbumInHeader?: boolean
  description?: any
  artistId?: any
  artists?: any
  artistName?: string
  type: string
  title: string
  uri?: any
  localImage?: any
  songs: any[]
  isLoading?: boolean
  subtitle?: string
  verified?: boolean
  inLibrary?: boolean
  onToggleLibrary?: () => void
  libraryLoading?: boolean
  songsTitle?: string
  songProps?: SongRowProps
  sections?: DetailSection[]
  extraSections?: any
  emptyLabel?: string
  emptyDescription?: string
}

type ActionBarProps = {
  handleDownloadAll: any
  isArtist: boolean
  title: string
  className?: string
  songCount: number
  isCurrentList: boolean
  playing: boolean
  shuffleActive: boolean
  inLibrary: boolean
  showLibraryToggle: boolean
  libraryLoading: boolean
  optionsDisabled: boolean
  onPlayPress: () => void
  onShuffle: () => void
  onToggleLibrary?: () => void
  onOpenOptions: (e: React.MouseEvent<HTMLButtonElement>) => void
  searchSlot?: React.ReactNode
}

const TITLE_MAX = 80
const TITLE_MIN = 28
const HEADER_REVEAL_START = 160
const HEADER_CONTENT_REVEAL_START = 220
const STICKY_TABLE_OFFSET = 64
const EMPTY_SONGS: any[] = []
const EMPTY_ARTISTS: any[] = []
const SUBTLE_ICON = "text-neutral-400 transition-all hover:text-white"

const clamp01 = (value: number) => Math.min(Math.max(value, 0), 1)

const filterSongs = (songs: any[], query: string) => {
  const q = query.trim().toLowerCase()
  if (!q) return songs

  return songs.filter((song: any) =>
    [song?.name, song?.artist, song?.album]
      .filter((value): value is string => typeof value === "string")
      .some((value) => value.toLowerCase().includes(q))
  )
}

const useFittedTitle = (title: string) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState(TITLE_MAX)

  useLayoutEffect(() => {
    const container = containerRef.current
    const heading = container?.querySelector("h1")
    const ctx = document.createElement("canvas").getContext("2d")
    if (!container || !heading || !ctx) return

    const measure = () => {
      const style = getComputedStyle(heading)
      const available = container.clientWidth
      ctx.font = `${style.fontWeight} ${TITLE_MAX}px ${style.fontFamily}`
      const letterSpacing = -TITLE_MAX * 0.05
      const textWidth =
        ctx.measureText(title).width +
        Math.max(0, title.length - 1) * letterSpacing
      const fitted =
        textWidth > available ? (TITLE_MAX * available) / textWidth : TITLE_MAX
      setSize(Math.round(Math.max(TITLE_MIN, Math.min(TITLE_MAX, fitted))))
    }

    const observer = new ResizeObserver(measure)
    observer.observe(container)
    measure()

    let cancelled = false
    document.fonts.ready.then(() => {
      if (!cancelled) measure()
    })

    return () => {
      cancelled = true
      observer.disconnect()
    }
  }, [title])

  return { containerRef, size }
}

const usePageChrome = (hasTable: boolean) => {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const headerRef = useRef<HTMLDivElement>(null)
  const headerBgRef = useRef<HTMLDivElement>(null)
  const headerContentRef = useRef<HTMLDivElement>(null)
  const tableHeaderRef = useRef<HTMLDivElement>(null)
  const sentinelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const scroller = scrollerRef.current
    if (!scroller) return
    let frame = 0

    const paint = () => {
      frame = 0
      const y = scroller.scrollTop
      const bg = clamp01((y - HEADER_REVEAL_START) / 100)
      const content = clamp01((y - HEADER_CONTENT_REVEAL_START) / 80)

      if (headerRef.current) {
        headerRef.current.style.pointerEvents =
          y > HEADER_CONTENT_REVEAL_START ? "auto" : "none"
      }
      if (headerBgRef.current) {
        headerBgRef.current.style.opacity = String(bg)
      }
      if (headerContentRef.current) {
        headerContentRef.current.style.opacity = String(content)
        headerContentRef.current.style.transform = `translate3d(0, ${(1 - content) * 6}px, 0)`
      }
    }

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(paint)
    }

    paint()
    scroller.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      scroller.removeEventListener("scroll", onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  useEffect(() => {
    const scroller = scrollerRef.current
    const sentinel = sentinelRef.current
    const table = tableHeaderRef.current
    if (!scroller || !sentinel || !table) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        const stuck = !entry.isIntersecting
        table.style.backgroundColor = stuck ? "#18181b" : "transparent"
        table.style.borderColor = stuck ? "rgba(255, 255, 255, 0.15)" : ""
      },
      {
        root: scroller,
        rootMargin: `-${STICKY_TABLE_OFFSET}px 0px 0px 0px`,
        threshold: 0,
      }
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [hasTable])

  return {
    scrollerRef,
    headerRef,
    headerBgRef,
    headerContentRef,
    tableHeaderRef,
    sentinelRef,
  }
}

const PlayPauseIcon = memo(
  ({
    active,
    playing,
    size,
  }: {
    active: boolean
    playing: boolean
    size: number
  }) =>
    active && playing ? (
      <PauseCircle sx={{ fontSize: size }} className="text-primary" />
    ) : (
      <PlayCircle sx={{ fontSize: size }} className="text-primary" />
    )
)
PlayPauseIcon.displayName = "PlayPauseIcon"

const ActionBar = memo(
  ({
    isArtist,
    handleDownloadAll,
    className = "",
    title,
    songCount,
    isCurrentList,
    playing,
    shuffleActive,
    inLibrary,
    showLibraryToggle,
    libraryLoading,
    optionsDisabled,
    onPlayPress,
    onShuffle,
    onToggleLibrary,
    onOpenOptions,
    searchSlot,
  }: ActionBarProps) => (
    <div
      className={`relative z-10 flex items-center justify-between ${className}`}
    >
      <div className="flex items-center gap-4">
        <WithTooltip text={playing ? "Pause" : "Play"}>
          <PlayPauseButton
            playing={isCurrentList && playing}
            onToggle={onPlayPress}
            size={56}
          />
        </WithTooltip>

        {songCount > 1 && (
          <WithTooltip
            text={
              !shuffleActive
                ? `Enable Shuffle for ${title}`
                : `Disable Shuffle for ${title}`
            }
          >
            <IconButton
              icon={
                <Shuffle
                  size={30}
                  strokeWidth={1.7}
                  className={shuffleActive ? "text-primary" : SUBTLE_ICON}
                />
              }
              size="lg"
              onClick={onShuffle}
            />
          </WithTooltip>
        )}

        {showLibraryToggle && (
          <WithTooltip
            text={inLibrary ? "Remove from Library" : "Add to Library"}
          >
            <IconButton
              size="lg"
              disabled={libraryLoading}
              onClick={onToggleLibrary}
              icon={
                <Icon
                  name={inLibrary ? "check_circle" : "add_circle"}
                  filled={inLibrary}
                  size={35}
                  className={inLibrary ? "text-primary" : SUBTLE_ICON}
                />
              }
            />
          </WithTooltip>
        )}

        {!isArtist && (
          <WithTooltip text={`Download ${title}`}>
            <IconButton
              onClick={handleDownloadAll}
              icon={<Icon name="download" size={35} className={SUBTLE_ICON} />}
            />
          </WithTooltip>
        )}

        <WithTooltip text={`More options for ${title} `}>
          <IconButton
            disabled={optionsDisabled}
            onClick={onOpenOptions}
            icon={<Icon name="more_horiz" size={35} className={SUBTLE_ICON} />}
          />
        </WithTooltip>
      </div>

      {searchSlot}
    </div>
  )
)
ActionBar.displayName = "ActionBar"

const HeaderSubtitle = memo(
  ({
    type,
    subtitle,
    artists,
    album,
    songCount,
    totalDuration,
  }: {
    type: string
    subtitle?: string
    artists: any[]
    album?: any
    songCount: number
    totalDuration: number
  }) => {
    if (subtitle !== undefined) return <>{subtitle}</>

    const songCountText =
      songCount === 0
        ? "No songs yet"
        : `${songCount} ${songCount === 1 ? "song" : "songs"}`
    const durationText =
      songCount > 0 ? `about ${formatDurationTime(totalDuration)}` : null

    const artistChips =
      artists.length > 0 ? (
        <div className="flex items-center gap-2">
          {artists.map((artist: any) => (
            <div key={artist.id} className="flex items-center gap-1">
              <img
                className={`size-5 rounded-full object-cover ${
                  artist?.image?.[2]?.url ? "" : "brightness-80 grayscale"
                }`}
                src={artist?.image?.[2]?.url ?? "/assets/images/fallback.png"}
                alt={artist?.name}
              />
              <Link
                href={`/artist/${artist.id}`}
                className="font-bold text-white hover:underline"
              >
                {artist.name}
              </Link>
            </div>
          ))}
        </div>
      ) : null

    const albumLink = album?.name ? (
      <Link
        href={`/album/${album.id}`}
        className="font-bold text-white hover:underline"
      >
        {album.name}
      </Link>
    ) : null

    const duration = durationText ? (
      <>
        <span>•</span>
        <span>{durationText}</span>
      </>
    ) : null

    if (type === "Artist") return <span>{songCountText}</span>

    if (type === "Song") {
      return (
        <>
          {artistChips}
          {artistChips && albumLink && <span>•</span>}
          {albumLink}
          {duration}
        </>
      )
    }

    return (
      <>
        {artistChips}
        {artists.length > 0 && <span>•</span>}
        <span>{songCountText}</span>
        {duration}
      </>
    )
  }
)
HeaderSubtitle.displayName = "HeaderSubtitle"

const LyricsPanel = memo(
  ({
    lyrics,
    expanded,
    onToggle,
  }: {
    lyrics: string
    expanded: boolean
    onToggle: () => void
  }) => {
    const mask = expanded
      ? "none"
      : "linear-gradient(to bottom, black 60%, transparent 100%)"

    return (
      <div className="min-w-0 flex-1">
        <p className="mb-2 text-2xl font-semibold text-white">Lyrics</p>
        <div
          style={{
            maxHeight: expanded ? "none" : 220,
            maskImage: mask,
            WebkitMaskImage: mask,
          }}
          className="overflow-hidden transition-all"
        >
          <p className="text-left text-base font-normal whitespace-pre-line text-muted-foreground">
            {lyrics}
          </p>
        </div>
        <Button
          type="button"
          size="lg"
          variant="ghost"
          onClick={onToggle}
          className="p-0 hover:bg-transparent!"
        >
          {expanded ? "Show less" : "...Show more"}
        </Button>
      </div>
    )
  }
)
LyricsPanel.displayName = "LyricsPanel"

const ArtistCard = memo(({ artist }: { artist: any }) => (
  <Link
    href={`/artist/${artist.id}`}
    className="group flex max-w-sm items-center gap-3 rounded-sm p-2 hover:bg-white/10"
  >
    <img
      className={`size-20 rounded-full object-cover ${
        artist?.image?.[2]?.url ? "" : "brightness-80 grayscale"
      }`}
      src={artist?.image?.[2]?.url ?? "/assets/images/fallback.png"}
      alt={artist?.name}
    />
    <div className="w-fit">
      <p className="text-sm font-semibold text-white">Artist</p>
      <span className="line-clamp-2 truncate text-base font-bold wrap-break-word text-white group-hover:underline">
        {artist.name}
      </span>
    </div>
  </Link>
))
ArtistCard.displayName = "ArtistCard"

const MediaRowCarousel = memo(
  ({
    items,
    type,
    onPressItem,
  }: {
    items: any[]
    type: "album" | "artist" | "playlist"
    onPressItem?: (item: any) => void
  }) => {
    const { resolveEntityTracks } = useUniversalPlay()

    return (
      <div className="grid w-full auto-rows-[0] grid-cols-[repeat(auto-fill,minmax(180px,1fr))] grid-rows-1 overflow-y-hidden px-2">
        {items.map((item, index) => (
          <div
            key={String(item.id ?? index)}
            className="min-w-0 overflow-hidden"
          >
            <MediaCard
              item={item}
              type={type}
              width="100%"
              resolveTracks={() =>
                resolveEntityTracks({ type, id: item.id, item })
              }
              onPress={() => onPressItem?.(item)}
            />
          </div>
        ))}
      </div>
    )
  }
)
MediaRowCarousel.displayName = "MediaRowCarousel"

const HorizontalSection = memo(({ section }: { section: DetailSection }) => (
  <div className="mt-10 w-full">
    <div className="mb-1 flex w-full items-center justify-between px-6">
      <h2 className="text-2xl font-bold text-white">{section.title}</h2>
      <Button
        type="button"
        variant="link"
        onClick={() => section.onPressShowAll?.()}
        className="text-muted-foreground"
      >
        Show All
      </Button>
    </div>
    <MediaRowCarousel
      items={section.data}
      type={section.type}
      onPressItem={section.onPressItem}
    />
  </div>
))
HorizontalSection.displayName = "HorizontalSection"

const ExtraSection = memo(({ section }: { section: any }) => {
  const { playEntity } = useUniversalPlay()

  const handlePlay = useCallback(
    (target: any, queue: any[]) => {
      playEntity({
        type: "song",
        id: target?.id,
        title: target?.name ?? target?.title,
        item: target,
        tracks: queue,
      })
    },
    [playEntity]
  )

  return (
    <div className="mt-10 w-full">
      {section?.headerType === "simple" && (
        <div className="mb-1 flex w-full items-center justify-between px-6">
          <div>
            {section?.subtitle && (
              <p className="text-sm tracking-tighter text-muted-foreground">
                {section.subtitle}
              </p>
            )}
            <h2 className="text-2xl font-semibold tracking-tighter text-white">
              {section?.title}
            </h2>
          </div>
          {section?.onPressShowAll && (
            <Button
              type="button"
              onClick={() => section.onPressShowAll()}
              variant="link"
              className="text-muted-foreground"
            >
              Show All
            </Button>
          )}
        </div>
      )}

      {section?.type !== "song" ? (
        <MediaRowCarousel
          items={section?.data ?? []}
          type={section.type}
          onPressItem={section.onPressItem}
        />
      ) : (
        <div className="flex flex-col gap-1 px-5">
          {section?.headerType === "card" && (
            <Link
              href={`/album/${section?.albumId}`}
              className="group flex w-full items-center gap-4 overflow-hidden rounded-t-xl bg-white/10 transition-all hover:bg-white/20"
            >
              <SafeImage
                name="Extra Section 'card' header type"
                uri={section?.albumCoverUri}
                className="size-20 object-cover transition-transform duration-300"
              />
              <div>
                {section?.subtitle && (
                  <p className="text-xs tracking-tighter text-white/90">
                    {section.subtitle}
                  </p>
                )}
                <h2 className="text-base font-semibold tracking-tighter text-white group-hover:underline">
                  {section?.title}
                </h2>
              </div>
            </Link>
          )}
          {section?.data?.map((song: any, index: number) => (
            <Songs
              key={song?.id ?? index}
              isAlbum={section?.headerType === "card"}
              index={index + 1}
              item={song}
              handlePlaySong={(target: any) => handlePlay(target, section.data)}
              showAlbumName
            />
          ))}
        </div>
      )}
    </div>
  )
})
ExtraSection.displayName = "ExtraSection"

const DetailScreen = ({
  playlist,
  id,
  type,
  showAlbumInHeader = true,
  description,
  album,
  title,
  uri,
  songs,
  isLoading = false,
  subtitle,
  verified = false,
  inLibrary = false,
  onToggleLibrary,
  libraryLoading = false,
  songsTitle,
  songProps,
  sections,
  extraSections,
  artists,
  emptyLabel = "songs",
  emptyDescription,
}: Props) => {
  const isMyPlaylist = type === "my-playlist"
  const isAlbum = type === "Album"
  const isArtist = type === "Artist"
  const isSong = type === "Song"
  const isLikedSongs = type === "Playlist" && title === "Liked Songs"
  const displayTitle = title || "Unknown"

  const [searchQuery, setSearchQuery] = useState("")
  const [openEditPlaylist, setOpenEditPlaylist] = useState(false)
  const [optionsOpen, setOptionsOpen] = useState(false)
  const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 })
  const [showFullLyrics, setShowFullLyrics] = useState(false)

  const [openDownloadDialog, setOpenDownloadDialog] = useState(false)

  const handleOpenDownloadDialog = () => {
    if (!songCount) {
      showToast({
        message: "No songs found",
      })
      return
    }

    if (songCount === 1 && song) {
      downloadSong(song, true)
      return
    }

    setOpenDownloadDialog(true)
  }

  const handleConfirmDownload = async () => {
    try {
      await downloadCollection(title ?? "collection", songList)
    } catch (e) {
      console.error("Download failed:", e)
      showToast({
        message: "Download failed",
        variant: "destructive",
      })
    }
  }

  const dominantColor = useDominantColor(uri, "#18181b")
  const { containerRef: titleRef, size: titleFontSize } =
    useFittedTitle(displayTitle)

  const songList = songs ?? EMPTY_SONGS
  const song = songList[0]
  const songCount = songList.length
  const showSearch = songCount > 1 && !isArtist
  const hasTable = !isLoading && songCount > 0 && !isSong
  const chrome = usePageChrome(hasTable)
  const { showToast } = AppToast()

  const { downloadCollection, downloadSong } = useDownload()

  const handleDownloadAll = async () => {
    if (!songs) {
      showToast({
        message: "No songs found",
      })
    }
    await downloadCollection(title ?? "collection", songs)
  }

  const handleDownloadSingle = async () => {
    if (!song) {
      showToast({
        message: "No song found",
      })
    }
    downloadSong(song, true)
  }

  const visibleSections = useMemo(
    () => (sections ?? []).filter((s) => (s.data?.length ?? 0) > 0),
    [sections]
  )
  const isEmptyCollection = songCount === 0 && visibleSections.length === 0

  const { data: lyrics = null, isLoading: lyricsLoading } =
    useQuery<Lyrics | null>({
      queryKey: ["lyrics", song?.id],
      queryFn: () =>
        getLyrics({
          trackName: song.name,
          artistName: song.artists?.primary?.[0]?.name,
          albumName: song.album?.name,
          duration: song.duration,
        }),
      enabled: isSong && !!song,
      staleTime: 24 * 60 * 60 * 1000,
      gcTime: 7 * 24 * 60 * 60 * 1000,
      retry: false,
      refetchOnWindowFocus: false,
    })
  const plainLyrics = lyrics?.plainLyrics

  const suggestedSongs = useSuggestedSongs(song?.id).suggestedSongs
  const suggested = suggestedSongs ?? EMPTY_SONGS

  const uniqueArtists = useMemo(() => {
    const map = new Map<string, any>()
    for (const artist of artists ?? EMPTY_ARTISTS) {
      if (artist?.id) map.set(String(artist.id), artist)
    }
    return Array.from(map.values()).slice(0, 3)
  }, [artists])

  const totalDuration = useMemo(
    () =>
      songList.reduce(
        (total: number, s: any) => total + (Number(s?.duration) || 0),
        0
      ),
    [songList]
  )

  const releaseLabel = useMemo(() => {
    if (isMyPlaylist) return "Private Playlist"
    if (type !== "Album" || songCount === 0) return type
    if (songCount <= 3 && totalDuration < 1800) return "Single"
    if (songCount <= 6 && totalDuration < 1800) return "EP"
    return "Album"
  }, [isMyPlaylist, type, songCount, totalDuration])

  const query = searchQuery.trim()
  const displaySongs = useMemo(
    () => (showSearch ? filterSongs(songList, query) : songList),
    [showSearch, songList, query]
  )
  const isSearching = showSearch && query.length > 0

  const { playEntity, shuffleEntity, getEntityPlaybackState } =
    useUniversalPlay()

  const detailType: UniversalMediaType = isLikedSongs
    ? "liked-songs"
    : isMyPlaylist
      ? "my-playlist"
      : (type.toLowerCase() as UniversalMediaType)

  const detailEntityId = isLikedSongs ? "liked-songs" : (id ?? song?.id)

  const {
    isCurrentSource: isCurrentList,
    isPlayingFromIt,
    isShuffledFromIt: shuffleActive,
  } = getEntityPlaybackState(detailType, detailEntityId)

  const entityPayload = useMemo(
    () => ({
      type: detailType,
      id: detailEntityId,
      title,
      image: uri,
      item: isMyPlaylist
        ? {
            ...(playlist ?? {}),
            id: detailEntityId,
            _id: detailEntityId,
            type: "my-playlist",
            name: title,
            image: playlist?.image ?? uri,
            songs: playlist?.songs ?? songList,
          }
        : (playlist ??
          album ?? {
            id: detailEntityId,
            name: title,
            image: uri,
            songs: songList,
          }),
      tracks: songList,
    }),
    [
      detailType,
      detailEntityId,
      title,
      uri,
      isMyPlaylist,
      playlist,
      album,
      songList,
    ]
  )

  const handlePlaySong = useCallback(
    (target: any) => {
      playEntity({
        ...entityPayload,
        startSong: target,
      })
    },
    [playEntity, entityPayload]
  )

  const handlePlayPress = useCallback(() => {
    playEntity(entityPayload)
  }, [playEntity, entityPayload])

  const handlePlaySuggestedSong = useCallback(
    (target: any) => {
      if (!target) return
      playEntity({
        type: "song",
        id: target.id,
        title: target.name ?? target.title,
        item: target,
        tracks: suggested,
      })
    },
    [playEntity, suggested]
  )

  const handleShufflePress = useCallback(() => {
    shuffleEntity(entityPayload)
  }, [shuffleEntity, entityPayload])

  const handleOpenOptions = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      const rect = e.currentTarget.getBoundingClientRect()
      setMenuPosition({ x: rect.right, y: rect.bottom })
      setOptionsOpen(true)
    },
    []
  )

  const handleSearchExpandChange = useCallback((open: boolean) => {
    if (!open) setSearchQuery("")
  }, [])

  const toggleLyrics = useCallback(() => setShowFullLyrics((p) => !p), [])

  const resolveSongList = useCallback(async () => songList, [songList])

  const optionsType =
    type === "Artist" ? "artist" : type === "Album" ? "album" : "playlist"

  const menuItem = useMemo(
    () => ({
      id,
      _id: id,
      name: title,
      songs: songList,
      type: isMyPlaylist ? "playlist" : type.toLowerCase(),
      primary_artists: artists,
      all_artists: artists,
    }),
    [id, title, songList, isMyPlaylist, type, artists]
  )

  const actionProps = {
    songCount,
    isCurrentList,
    shuffleActive,
    inLibrary,
    showLibraryToggle: !!onToggleLibrary && !isMyPlaylist,
    libraryLoading,
    optionsDisabled: songCount === 0 && (isArtist || isLikedSongs),
    onPlayPress: handlePlayPress,
    onShuffle: handleShufflePress,
    onToggleLibrary,
    onOpenOptions: handleOpenOptions,
  }

  const searchSlot = showSearch ? (
    <div className="w-70 shrink-0">
      <ExpandableSearch
        size={40}
        value={searchQuery}
        onChange={setSearchQuery}
        onExpandChange={handleSearchExpandChange}
        placeholder="Search songs..."
      />
    </div>
  ) : null

  return (
    <div className="relative h-full w-full overflow-hidden bg-transparent select-none">
      <div
        ref={chrome.headerRef}
        className="pointer-events-none absolute inset-x-0 top-0 z-40 flex h-16 items-center px-6"
      >
        <div
          ref={chrome.headerBgRef}
          className="absolute inset-0 transform-gpu overflow-hidden backdrop-blur-2xl will-change-[opacity]"
          style={{ opacity: 0, backgroundColor: dominantColor }}
        />
        <div
          ref={chrome.headerContentRef}
          className="relative z-10 flex w-full min-w-0 transform-gpu items-center justify-between gap-4 will-change-[opacity,transform]"
          style={{ opacity: 0, transform: "translate3d(0, 6px, 0)" }}
        >
          <div className="flex min-w-0 items-center gap-4">
            <PlayPauseButton
              playing={isPlayingFromIt}
              onToggle={handlePlayPress}
              size={46}
            />
            <p className="truncate text-2xl font-bold tracking-tight text-white">
              {displayTitle}
            </p>
          </div>
        </div>
      </div>

      <ScrollArea viewportRef={chrome.scrollerRef} className="h-full w-full">
        <div className="relative min-h-full w-full">
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-[450px] transition-all duration-500"
            style={{
              background: `linear-gradient(to bottom, ${dominantColor} 0%, color-mix(in srgb, ${dominantColor} 60%, transparent) 60%, transparent 100%)`,
            }}
          />

          <div className="relative z-10 flex items-end gap-6 p-5 pb-6">
            <div className="group relative">
              <TiltImageDialog src={uri} alt={displayTitle}>
                <SafeImage
                  name="detail cover"
                  uri={uri}
                  className={`aspect-square w-58 shrink-0 cursor-pointer object-cover shadow-[0_8px_40px_rgba(0,0,0,0.6)] transition-all hover:scale-[1.01] ${
                    type === "Artist" ? "rounded-full" : "rounded-[3px]"
                  }`}
                />
              </TiltImageDialog>

              {isMyPlaylist && (
                <button
                  type="button"
                  onClick={() => setOpenEditPlaylist(true)}
                  className="absolute top-0 flex h-full w-full cursor-pointer flex-col items-center justify-center bg-black/70 opacity-0 group-hover:opacity-100"
                >
                  <Icon name="edit" size={40} />
                  Edit Playlist
                </button>
              )}
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-2.5">
              {type !== "Artist" && (
                <span className="text-sm font-semibold text-white">
                  {releaseLabel}
                </span>
              )}

              <div ref={titleRef} className="@container w-full min-w-0">
                <h1
                  style={{ fontSize: `${titleFontSize}px` }}
                  className="line-clamp-3 w-full py-1 leading-[1.05] font-extrabold tracking-tighter wrap-break-word text-white"
                >
                  {displayTitle}
                </h1>
              </div>

              {description && (
                <span className="text-sm text-white/80">{description}</span>
              )}

              {verified && (
                <div className="flex items-center gap-2">
                  <Icon
                    name="verified"
                    filled
                    size={25}
                    className="text-primary"
                  />
                  <span className="font-semibold">Verified Artist</span>
                </div>
              )}

              <div
                className={`flex flex-wrap items-center gap-1 ${
                  type === "Artist" ? "text-base" : "text-sm"
                } text-white/80`}
              >
                <HeaderSubtitle
                  type={type}
                  subtitle={subtitle}
                  artists={uniqueArtists}
                  album={album}
                  songCount={songCount}
                  totalDuration={totalDuration}
                />
              </div>
            </div>
          </div>

          <div className="relative z-9 flex flex-col gap-4 bg-secondary/25 pb-40 text-sm text-muted-foreground backdrop-blur-2xl">
            {isLoading ? (
              <div className="mx-4 py-20">
                <Spinner
                  variant="spokes"
                  color="white"
                  className="h-full w-full"
                />
              </div>
            ) : isEmptyCollection ? (
              <>
                <ActionBar
                  isArtist={isArtist}
                  playing={isPlayingFromIt}
                  handleDownloadAll={handleOpenDownloadDialog}
                  title={title}
                  className="px-5 py-6"
                  {...actionProps}
                />
                <Empty description={emptyDescription} label={emptyLabel} />
              </>
            ) : (
              <>
                {songCount > 0 && (
                  <div className="px-5">
                    <ActionBar
                      playing={isPlayingFromIt}
                      isArtist={isArtist}
                      handleDownloadAll={handleOpenDownloadDialog}
                      title={title}
                      className="py-6"
                      {...actionProps}
                      searchSlot={searchSlot}
                    />

                    {songsTitle && (
                      <h2 className="mb-2 text-2xl font-bold text-white">
                        {songsTitle}
                      </h2>
                    )}

                    {!isSong && (
                      <>
                        <div
                          ref={chrome.sentinelRef}
                          aria-hidden
                          className="h-px"
                        />
                        <div
                          ref={chrome.tableHeaderRef}
                          className="sticky top-16 z-30 -mx-5 mb-3 grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-b border-white/10 px-5 py-2 text-sm text-muted-foreground transition-colors duration-200 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_auto]"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span className="flex w-10 shrink-0 items-center justify-center">
                              #
                            </span>
                            <span className="truncate">Title</span>
                          </div>
                          <div className="hidden min-w-0 ps-1 md:block">
                            {showAlbumInHeader && <span>Album</span>}
                          </div>
                          <div className="flex shrink-0 items-center justify-end gap-3">
                            <span className="w-10" />
                            <div className="flex min-w-10 items-center">
                              <Clock className="h-4 w-4" />
                            </div>
                            <span className="w-6" />
                          </div>
                        </div>

                        {isSearching && displaySongs.length === 0 ? (
                          <p className="py-6 text-center text-white/60">
                            No matching songs for &quot;{query}&quot;
                          </p>
                        ) : (
                          <div className="flex flex-col">
                            {displaySongs.map((item: any, index: number) => (
                              <Songs
                                key={String(item.id ?? index)}
                                playlistId={id}
                                showAddedToLiked
                                showAddedOnHover={isLikedSongs}
                                showAddButton={false}
                                index={index + 1}
                                item={item}
                                handlePlaySong={handlePlaySong}
                                {...songProps}
                              />
                            ))}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}

                {isSong && (
                  <div className="@container w-full px-5">
                    <div className="flex flex-col gap-6 @3xl:flex-row">
                      {!lyricsLoading && plainLyrics && (
                        <LyricsPanel
                          lyrics={plainLyrics}
                          expanded={showFullLyrics}
                          onToggle={toggleLyrics}
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        {uniqueArtists.map((artist: any) => (
                          <ArtistCard key={artist.id} artist={artist} />
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {visibleSections.map((section) => (
                  <HorizontalSection key={section.title} section={section} />
                ))}

                {suggested.length > 0 && (
                  <section className="mt-10 space-y-3">
                    <div>
                      <p className="px-5 text-2xl font-semibold tracking-tighter text-white">
                        Recommended
                      </p>
                      <h2 className="px-5 text-sm tracking-tighter text-muted-foreground">
                        Based on {songCount > 1 ? "these songs" : "this song"}
                      </h2>
                    </div>
                    <div className="flex flex-col gap-1 px-5">
                      {suggested.map((target: any, index: number) => (
                        <Songs
                          key={target?.id ?? index}
                          item={target}
                          handlePlaySong={handlePlaySuggestedSong}
                          showAlbumName
                        />
                      ))}
                    </div>
                  </section>
                )}

                {extraSections?.map((item: any) => (
                  <ExtraSection key={item.title} section={item} />
                ))}
              </>
            )}
          </div>
        </div>
      </ScrollArea>

      {isSong ? (
        <SongOptionsSheet
          sheetOpen={optionsOpen}
          setSheetOpen={setOptionsOpen}
          menuPosition={menuPosition}
          song={song}
          showRemoveFromPlaylist={isMyPlaylist}
          playlistId={id}
          isAlbum={isAlbum}
          isArtist={isArtist}
        />
      ) : (
        <MediaOptionsSheet
          isLikedSongs={isLikedSongs}
          haveSongs={songCount > 0}
          isPlayingFromIt={isPlayingFromIt}
          isShuffle={shuffleActive}
          sheetOpen={optionsOpen}
          setSheetOpen={setOptionsOpen}
          menuPosition={menuPosition}
          type={optionsType}
          item={menuItem}
          isMyPlaylist={isMyPlaylist}
          resolveTracks={resolveSongList}
        />
      )}

      <EditPlaylistDialog
        playlist={playlist}
        onOpenChange={setOpenEditPlaylist}
        open={openEditPlaylist}
      />

      <DownloadConfirmDialog
        open={openDownloadDialog}
        onOpenChange={setOpenDownloadDialog}
        songsCount={songCount}
        onConfirm={handleConfirmDownload}
      />
    </div>
  )
}

export default memo(DetailScreen)
