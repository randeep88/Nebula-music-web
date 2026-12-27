"use client"

import React from "react"
import { Button, ScrollArea } from "panelui-web"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { useHorizontalScroll } from "@/src/hooks/useHorizontalScroll"

type HorizontalScrollAreaProps = {
  children: React.ReactNode
  scrollAmount?: number
  fade?: boolean
  showButtons?: boolean
  hideScrollbar?: boolean
  className?: string
  contentClassName?: string
  buttonTopClass?: string
}

const HorizontalScrollArea = ({
  children,
  scrollAmount = 600,
  fade = true,
  showButtons = true,
  hideScrollbar = true,
  className = "",
  contentClassName = "flex w-max px-7 pb-2",
  buttonTopClass = "top-[112px]",
}: HorizontalScrollAreaProps) => {
  const { wrapperRef, canScrollLeft, canScrollRight, scrollLeft, scrollRight } =
    useHorizontalScroll(scrollAmount)

  return (
    <div
      ref={wrapperRef}
      className={`group/scroll relative w-full ${className}`}
    >
      {showButtons && canScrollLeft && (
        <button
          type="button"
          aria-label="Scroll left"
          onClick={scrollLeft}
          className={`absolute ${buttonTopClass} group left-2 z-20 flex -translate-y-1/2 items-center justify-center rounded-full bg-accent! p-1.5 text-white opacity-0 shadow-lg backdrop-blur-md transition-all duration-200 group-hover/scroll:opacity-100 hover:bg-accent/90!`}
        >
          <ChevronLeft
            size={25}
            className="text-white/70 transition-all group-hover:text-white"
          />
        </button>
      )}

      <ScrollArea
        fade={fade}
        orientation="horizontal"
        className={
          hideScrollbar ? "**:data-[slot=scroll-area-scrollbar]:hidden" : ""
        }
        viewportClassName="[--scroll-area-fade:4rem]"
      >
        <div className={contentClassName}>{children}</div>
      </ScrollArea>

      {showButtons && canScrollRight && (
        <button
          type="button"
          aria-label="Scroll right"
          onClick={scrollRight}
          className={`absolute ${buttonTopClass} group right-2 z-20 flex -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-accent! p-1.5 text-white opacity-0 shadow-lg backdrop-blur-md transition-all duration-200 group-hover/scroll:opacity-100 hover:bg-accent/90!`}
        >
          <ChevronRight
            size={25}
            className="text-white/70 transition-all group-hover:text-white"
          />
        </button>
      )}
    </div>
  )
}

export default HorizontalScrollArea
