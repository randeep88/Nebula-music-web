"use client"

import type { KeyboardEvent, MouseEvent } from "react"
import { SafeImage } from "./SafeImage"
import { PauseCircle, PlayCircle } from "@mui/icons-material"
import IconButton from "./IconButton"

type Props = {
  item: any
  onPress?: () => void
  onPlayPress: () => void
  isPlayingFromIt: boolean
}

const QuickPlayCard = ({
  item,
  isPlayingFromIt,
  onPlayPress,
  onPress,
}: Props) => {
  const cardData = item?.type === "song" ? item.data : item
  const showPause = isPlayingFromIt

  const handlePlayPause = async (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation()
    onPlayPress()
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      onPress?.()
    }
  }

  const title = cardData?.title ?? cardData?.name
  const image =
    cardData?.image?.[1]?.url ??
    cardData?.image?.[2]?.url ??
    (typeof cardData?.image === "string" ? cardData.image : undefined) ??
    cardData?.coverImage

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onPress}
      onKeyDown={handleKeyDown}
      className="group @container relative flex aspect-22/4 min-h-12 w-full min-w-0 cursor-pointer items-center lg:gap-[1cqw] gap-[2cqw] overflow-hidden rounded bg-white/10 text-left transition-all duration-200 hover:bg-white/20"
    >
      <div className="aspect-square h-full min-h-12 min-w-12 shrink-0">
        <SafeImage
          name={title ?? "quick play card"}
          uri={item?.image}
          className="h-full w-full object-cover shadow-lg shadow-neutral-900"
        />
      </div>

      <p
        className={`min-w-0 flex-1 truncate text-left text-[clamp(0.875rem,5.2cqw,1rem)] font-bold ${
          showPause ? "text-primary" : "text-white"
        }`}
      >
        {title}
      </p>

      <IconButton
        hoverable={false}
        size="sm"
        onClick={handlePlayPause}
        className={`absolute top-1/2 right-[4cqw] z-50 -translate-y-1/2 rounded-full bg-black! p-0! shadow-lg shadow-black/50 transition-opacity duration-300 ${
          showPause ? "opacity-100" : "opacity-0 group-hover:opacity-100"
        }`}
        icon={
          showPause ? (
            <PauseCircle
              sx={{ fontSize: "clamp(2rem, 15cqw, 4rem)" }}
              className="text-primary"
            />
          ) : (
            <PlayCircle
              sx={{ fontSize: "clamp(2rem, 15cqw, 4rem)" }}
              className="text-primary"
            />
          )
        }
      />
    </div>
  )
}

export default QuickPlayCard
