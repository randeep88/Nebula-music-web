"use client"

import { useDominantColor } from "../hooks/useDominantColor"

type GenreCardProps = {
  item: any
  onClick: () => any
}

const GenreCard = ({ item, onClick }: GenreCardProps) => {
  const dominantColor = useDominantColor(String(item.image), "#18181b")
  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative flex h-40 w-full cursor-pointer items-center overflow-hidden rounded-md bg-neutral-900 p-1 text-left transition-all hover:bg-neutral-800/90 active:scale-[0.98]"
      style={{ backgroundColor: dominantColor }}
    >
      <div className="relative z-10 flex h-full w-full min-w-0 items-start justify-between gap-3">
        <span className="line-clamp-2 block min-w-0 flex-1 p-3 text-2xl font-bold wrap-break-word break-all text-white">
          {item?.label}
        </span>
        {item?.image ? (
          <img
            src={String(item.image)}
            alt={item?.label ?? "Genre"}
            className="absolute -right-2 -bottom-2 size-30 shrink-0 rotate-30 transform rounded object-cover shadow-lg"
          />
        ) : null}
      </div>
    </button>
  )
}

export default GenreCard
