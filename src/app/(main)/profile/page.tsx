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
import { Button, ScrollArea, Spinner } from "panelui-web"
import { useHorizontalScroll } from "@/src/hooks/useHorizontalScroll"
import { useDominantColor } from "@/src/hooks/useDominantColor"
import useUser from "@/src/hooks/useUser"
import { useLibrary } from "@/src/hooks/useLibrary"
import { SafeImage } from "@/src/components/SafeImage"
import { Empty } from "@/src/components/EmptyView"
import Songs from "@/src/components/Songs"
import MediaCard from "@/src/components/MediaCard"
import useMyPlaylist from "@/src/hooks/useMyPlaylist"
import { Icon } from "@/src/components/Icon"
import EditProfileDialog from "@/src/components/EditProfileDialog"
import { useOpenSection } from "@/src/hooks/useOpenSection"
import { useUniversalPlay } from "@/src/hooks/useUniversalPlay"
import { normalizePlaylist } from "@/src/components/LibraryBar"

const Profile = () => {
  const { openSection } = useOpenSection()
  const scroller = useRef<HTMLDivElement>(null)
  const headerRef = useRef<HTMLDivElement>(null)
  const headerBgRef = useRef<HTMLDivElement>(null)
  const headerContentRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLDivElement>(null)
  const [titleFontSize, setTitleFontSize] = useState(80)
  const [openEditProfile, setOpenEditProfile] = useState(false)

  const { user } = useUser()
  const { isLoading } = useLibrary()
  const { wrapperRef } = useHorizontalScroll(600)

  const displayName = user?.username ?? user?.name ?? "User"
  const avatarUri = user?.profilePic ?? user?.avatar
  const dominantColor = useDominantColor(avatarUri, "#18181b")

  const { playEntity, resolveEntityTracks, likedSongs } = useUniversalPlay()
  const { myPlaylists } = useMyPlaylist()

  const normalizedMyPlaylists = useMemo(
    () =>
      (myPlaylists ?? []).map((item: any) => {
        const norm = normalizePlaylist(item, "my-playlist")
        return {
          ...norm.data,
          type: "my-playlist",
          coverImage: item.coverImage,
        }
      }),
    [myPlaylists]
  )

  useLayoutEffect(() => {
    const container = titleRef.current
    if (!container) return

    const canvas = document.createElement("canvas")
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const updateFontSize = () => {
      const heading = container.querySelector("h1")
      if (!heading) return

      const style = window.getComputedStyle(heading)
      const maxSize = 100
      const minSize = 28
      const availableWidth = container.clientWidth

      ctx.font = `${style.fontWeight} ${maxSize}px ${style.fontFamily}`

      const letterSpacing = -maxSize * 0.05
      const textWidth =
        ctx.measureText(displayName).width +
        Math.max(0, displayName.length - 1) * letterSpacing

      const calculatedSize =
        textWidth > availableWidth
          ? (maxSize * availableWidth) / textWidth
          : maxSize

      setTitleFontSize(Math.max(minSize, Math.min(maxSize, calculatedSize)))
    }

    const observer = new ResizeObserver(updateFontSize)
    observer.observe(container)
    updateFontSize()
    document.fonts.ready.then(updateFontSize)

    return () => observer.disconnect()
  }, [displayName])

  useEffect(() => {
    const el = scroller.current
    if (!el) return

    let ticking = false

    const updateHeader = () => {
      const y = el.scrollTop
      const bgOpacity = Math.min(Math.max((y - 160) / 100, 0), 1)
      const contentOpacity = Math.min(Math.max((y - 220) / 80, 0), 1)
      const active = y > 220

      if (headerRef.current) {
        headerRef.current.style.pointerEvents = active ? "auto" : "none"
      }
      if (headerBgRef.current) {
        headerBgRef.current.style.opacity = String(bgOpacity)
      }
      if (headerContentRef.current) {
        headerContentRef.current.style.opacity = String(contentOpacity)
        headerContentRef.current.style.transform = `translate3d(0, ${(1 - contentOpacity) * 6}px, 0)`
      }
      ticking = false
    }

    const onScroll = () => {
      if (!ticking) {
        ticking = true
        window.requestAnimationFrame(updateHeader)
      }
    }

    updateHeader()
    el.addEventListener("scroll", onScroll, { passive: true })
    return () => el.removeEventListener("scroll", onScroll)
  }, [])

  const handlePlaySong = useCallback(
    (song: any) => {
      playEntity({
        type: "liked-songs",
        id: "liked-songs",
        title: "Liked Songs",
        tracks: likedSongs,
        startSong: song,
      })
    },
    [playEntity, likedSongs]
  )

  return (
    <div className="relative h-full w-full overflow-hidden bg-transparent select-none">
      {/* ================= STICKY TOP HEADER BAR ================= */}
      <div
        ref={headerRef}
        className="pointer-events-none absolute inset-x-0 top-0 z-40 flex h-16 items-center px-6"
      >
        <div
          ref={headerBgRef}
          className="absolute inset-0 transform-gpu overflow-hidden backdrop-blur-2xl will-change-[opacity]"
          style={{
            opacity: 0,
            backgroundColor: dominantColor,
          }}
        />
        <div
          ref={headerContentRef}
          className="relative z-10 flex w-full min-w-0 transform-gpu items-center gap-3 will-change-[opacity,transform]"
          style={{ opacity: 0, transform: "translate3d(0, 6px, 0)" }}
        >
          <SafeImage
            name="header avatar"
            uri={avatarUri}
            className="size-9 shrink-0 rounded-full object-cover"
          />
          <p className="truncate text-2xl font-bold tracking-tight text-white">
            {displayName}
          </p>
        </div>
      </div>

      {/* ================= SCROLLABLE CONTENT ================= */}
      <ScrollArea viewportRef={scroller} className="h-full w-full">
        <div className="relative min-h-full w-full">
          {/* Dominant color gradient backdrop */}
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-[400px] transition-all duration-500"
            style={{
              background: `linear-gradient(
                to bottom,
                ${dominantColor} 0%,
                color-mix(in srgb, ${dominantColor} 60%, transparent) 60%,
                transparent 100%
              )`,
            }}
          />

          {/* ================= HERO SECTION ================= */}
          <div className="relative z-10 flex items-end gap-6 p-5 pb-6">
            <div className="group relative">
              <SafeImage
                name="detail cover"
                uri={avatarUri}
                className="aspect-square w-57 shrink-0 cursor-pointer rounded-full object-cover shadow-[0_8px_40px_rgba(0,0,0,0.6)] transition-all hover:scale-[1.01]"
              />

              <div
                onClick={() => setOpenEditProfile(true)}
                className="absolute top-0 flex h-full w-full cursor-pointer flex-col items-center justify-center rounded-full bg-black/70 opacity-0 group-hover:opacity-100"
              >
                <Icon name="edit" size={40} />
                Edit Profile
              </div>
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-2.5">
              <span className="text-sm font-semibold text-white">Profile</span>

              <div ref={titleRef} className="@container w-full min-w-0">
                <h1
                  style={{ fontSize: `${titleFontSize}px` }}
                  className="line-clamp-3 w-full py-1 leading-[1.05] font-extrabold tracking-tighter wrap-break-word text-white"
                >
                  {displayName}
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 text-sm text-white/80">
                <span>
                  {myPlaylists?.length}{" "}
                  {myPlaylists?.length === 1 ? "Playlist" : "Playlists"}
                </span>
                <span>•</span>
                <span>
                  {likedSongs.length}{" "}
                  {likedSongs.length === 1 ? "Liked Song" : "Liked Songs"}
                </span>
              </div>
            </div>
          </div>

          {/* ================= PROFILE CONTENT ================= */}
          <div className="relative z-10 flex flex-col gap-8 bg-secondary/30 pt-6 pb-40 text-sm text-muted-foreground">
            {isLoading ? (
              <div className="mx-4 py-20">
                <Spinner
                  variant="spokes"
                  color="white"
                  className="h-full w-full"
                />
              </div>
            ) : myPlaylists.length === 0 && likedSongs.length === 0 ? (
              <Empty
                label="activity"
                description="Save playlists or like songs to see them on your profile."
              />
            ) : (
              <>
                {/* Public / Saved Playlists */}
                {myPlaylists?.length > 0 && (
                  <section className="w-full">
                    <div className="mb-1 flex w-full items-center justify-between px-6">
                      <h2 className="text-2xl font-bold text-white">
                        Playlists
                      </h2>
                      <Button
                        onClick={() => openSection(`playlist`, `My Playlists`)}
                        variant="link"
                        className="text-muted-foreground"
                      >
                        Show All
                      </Button>
                    </div>

                    <div ref={wrapperRef} className="group/scroll w-full">
                      <ScrollArea
                        fade
                        orientation="horizontal"
                        className="**:data-[slot=scroll-area-scrollbar]:hidden"
                      >
                        <div className="flex w-max px-2 pb-2">
                          {normalizedMyPlaylists.map(
                            (item: any, index: number) => (
                              <MediaCard
                                isMyPlaylist={true}
                                key={String(item.id ?? index)}
                                item={item}
                                showPlayButton={true}
                                type="playlist"
                                width={200}
                                showMore={true}
                                playlistId={item.id}
                                resolveTracks={() =>
                                  resolveEntityTracks({
                                    type: "my-playlist",
                                    id: item.id,
                                    item,
                                  })
                                }
                              />
                            )
                          )}
                        </div>
                      </ScrollArea>
                    </div>
                  </section>
                )}

                {/* Liked Songs Preview */}
                {likedSongs.length > 0 && (
                  <section className="px-5">
                    <div className="mb-3 px-1">
                      <h2 className="text-2xl font-bold text-white">
                        Liked Songs
                      </h2>
                      <p className="text-xs text-muted-foreground">
                        Only visible to you
                      </p>
                    </div>

                    <div className="flex flex-col">
                      {likedSongs
                        .slice(0, 10)
                        .map((song: any, index: number) => (
                          <Songs
                            key={String(song?.id ?? index)}
                            index={index + 1}
                            item={song}
                            showAddedToLiked
                            showAddButton={false}
                            handlePlaySong={handlePlaySong}
                          />
                        ))}
                    </div>
                  </section>
                )}
              </>
            )}
          </div>
        </div>
      </ScrollArea>

      <EditProfileDialog
        onOpenChange={setOpenEditProfile}
        open={openEditProfile}
      />
    </div>
  )
}

export default memo(Profile)
