"use client"

import React, { memo, useCallback, useMemo, useRef, useState } from "react"
import { X } from "lucide-react"
import { usePlayer } from "@/src/hooks/usePlayer"
import { useSongData } from "@/src/hooks/useSongData"
import { Button, ScrollArea } from "panelui-web"
import { usePlayerStore } from "../store/usePlayerStore"
import Songs from "./Songs"

type QueueEntry = {
  key: string
  item: any
  realIndex: number
}

type QueueListProps = {
  className?: string
}

const QueueSongRow = memo(
  ({
    queueItem,
    isCurrent,
    isPlaying,
    queueLength,
    realIndex,
    dragIndex,
    dragOverIndex,
    onPlay,
    onRemove,
    onDragStart,
    onDragOver,
    onDrop,
    onDragEnd,
  }: {
    queueItem: any
    isCurrent: boolean
    isPlaying: boolean
    queueLength: number
    realIndex: number
    dragIndex: number | null
    dragOverIndex: number | null
    onPlay: (index: number) => void
    onRemove: (index: number) => void
    onDragStart: (index: number) => void
    onDragOver: (e: React.DragEvent, index: number) => void
    onDrop: (index: number) => void
    onDragEnd: () => void
  }) => {
    const songId = queueItem?.mediaId ?? queueItem?.id
    const { data: songDetail } = useSongData(songId)
    const fullSong = songDetail?.[0] ?? queueItem

    return (
      <Songs
        variant="compact"
        item={fullSong}
        isActive={isCurrent}
        isPlaying={isCurrent && isPlaying}
        playOnSingleClick
        showPlayingIndicator={false}
        showOptions
        showContextMenu
        showAddButton={false}
        showDragHandle={!isCurrent}
        showRemoveButton={!isCurrent && queueLength > 1}
        onRemove={() => onRemove(realIndex)}
        draggable={!isCurrent}
        isDragOver={
          !isCurrent && dragOverIndex === realIndex && dragIndex !== realIndex
        }
        onDragStart={() => onDragStart(realIndex)}
        onDragOver={(e) => onDragOver(e, realIndex)}
        onDrop={() => onDrop(realIndex)}
        onDragEnd={onDragEnd}
        onPlay={() => onPlay(realIndex)}
      />
    )
  }
)

QueueSongRow.displayName = "QueueSongRow"

const QueueList = ({ className = "" }: QueueListProps) => {
  const player = usePlayer()
  const playerRef = useRef(player)
  const { setQueueOpen } = usePlayerStore()
  playerRef.current = player

  const { queue = [], activeIndex = 0, playing } = player

  const [dragIndex, setDragIndex] = useState<number | null>(null)
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null)

  const rows = useMemo<QueueEntry[]>(() => {
    const seen: Record<string, number> = {}

    return queue.map((item: any, realIndex: number) => {
      const id = item.url || item.id || item.mediaId
      const count = (seen[id] ?? 0) + 1
      seen[id] = count

      return {
        key: `${id}#${count}`,
        item,
        realIndex,
      }
    })
  }, [queue])

  const currentRow = rows[activeIndex] ?? null
  const upcomingRows = rows.slice(activeIndex + 1)

  const onPlay = useCallback((index: number) => {
    playerRef.current.skipToIndex(index)
  }, [])

  const onRemove = useCallback((index: number) => {
    playerRef.current.removeFromQueue(index)
  }, [])

  const onDragStart = useCallback((index: number) => {
    setDragIndex(index)
  }, [])

  const onDragOver = useCallback((e: React.DragEvent, index: number) => {
    e.preventDefault()
    setDragOverIndex(index)
  }, [])

  const onDrop = useCallback(
    (toIndex: number) => {
      if (dragIndex !== null && dragIndex !== toIndex) {
        playerRef.current.moveInQueue(dragIndex, toIndex)
      }
      setDragIndex(null)
      setDragOverIndex(null)
    },
    [dragIndex]
  )

  const onDragEnd = useCallback(() => {
    setDragIndex(null)
    setDragOverIndex(null)
  }, [])

  return (
    <div className={`flex h-full min-h-0 w-full flex-col ${className}`}>
      <style>{`
        @keyframes nowPlayingSlideIn {
          0% {
            opacity: 0;
            transform: translateY(14px) scale(0.98);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        .animate-now-playing {
          animation: nowPlayingSlideIn 280ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
      `}</style>

      {/* Header */}
      <div className="flex shrink-0 items-center justify-between p-4">
        <h2 className="text-base font-bold text-white">Queue</h2>

        <Button
          type="button"
          onClick={() => setQueueOpen(false)}
          variant="ghost"
          size="icon-sm"
          aria-label="Close queue"
          className="rounded-full text-neutral-400 hover:bg-white/10 hover:text-white"
        >
          <X size={20} />
        </Button>
      </div>

      {queue.length === 0 ? (
        <p className="p-4 py-10 text-center text-sm text-neutral-400">
          Your queue is empty
        </p>
      ) : (
        <ScrollArea fade>
          {/* FIXED NOW PLAYING SECTION */}
          {currentRow && (
            <div className="shrink-0 pb-7 pt-4">
              <p className="px-4 pb-1.5 text-base font-semibold text-white/90">
                Now playing
              </p>
              <div key={currentRow.key} className="animate-now-playing px-2">
                <QueueSongRow
                  queueItem={currentRow.item}
                  isCurrent
                  isPlaying={playing}
                  queueLength={queue.length}
                  realIndex={currentRow.realIndex}
                  dragIndex={dragIndex}
                  dragOverIndex={dragOverIndex}
                  onPlay={onPlay}
                  onRemove={onRemove}
                  onDragStart={onDragStart}
                  onDragOver={onDragOver}
                  onDrop={onDrop}
                  onDragEnd={onDragEnd}
                />
              </div>
            </div>
          )}

          {/* SCROLLABLE UPCOMING SECTION */}
          <div className="flex min-h-0 flex-1 flex-col">
            <p className="px-4 text-base font-semibold text-white/90">
              Next up
            </p>

            <div className="flex min-h-0 flex-1 flex-col px-2 pt-1 pb-6">
              {upcomingRows.length === 0 ? (
                <p className="px-2 py-6 text-center text-base text-neutral-400">
                  No upcoming songs
                </p>
              ) : (
                upcomingRows.map((row) => (
                  <QueueSongRow
                    key={row.key}
                    queueItem={row.item}
                    isCurrent={false}
                    isPlaying={false}
                    queueLength={queue.length}
                    realIndex={row.realIndex}
                    dragIndex={dragIndex}
                    dragOverIndex={dragOverIndex}
                    onPlay={onPlay}
                    onRemove={onRemove}
                    onDragStart={onDragStart}
                    onDragOver={onDragOver}
                    onDrop={onDrop}
                    onDragEnd={onDragEnd}
                  />
                ))
              )}
            </div>
          </div>
        </ScrollArea>
      )}
    </div>
  )
}

export default memo(QueueList)
