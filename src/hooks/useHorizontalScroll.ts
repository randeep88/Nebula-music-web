"use client"

import { useCallback, useEffect, useState } from "react"

export const useHorizontalScroll = (scrollAmount = 600) => {
  const [wrapper, setWrapper] = useState<HTMLDivElement | null>(null)
  const [viewport, setViewport] = useState<HTMLElement | null>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  // ScrollArea ka viewport wrapper ke andar hota hai. Agar wo baad mein render ho, to MutationObserver se pakadte hain.
  useEffect(() => {
    if (!wrapper) return

    const find = () => {
      const el = wrapper.querySelector<HTMLElement>(
        '[data-slot="scroll-area-viewport"]'
      )
      if (el) setViewport(el)
      return !!el
    }

    if (find()) return

    const observer = new MutationObserver(() => {
      if (find()) observer.disconnect()
    })
    observer.observe(wrapper, { childList: true, subtree: true })

    return () => observer.disconnect()
  }, [wrapper])

  useEffect(() => {
    if (!viewport) return

    const update = () => {
      setCanScrollLeft(viewport.scrollLeft > 0)
      setCanScrollRight(
        viewport.scrollLeft + viewport.clientWidth < viewport.scrollWidth - 1
      )
    }

    update()
    viewport.addEventListener("scroll", update, { passive: true })

    const resizeObserver = new ResizeObserver(update)
    resizeObserver.observe(viewport)
    if (viewport.firstElementChild) {
      resizeObserver.observe(viewport.firstElementChild)
    }

    // Naye cards aane par scrollWidth badalta hai
    const mutationObserver = new MutationObserver(update)
    mutationObserver.observe(viewport, { childList: true, subtree: true })

    return () => {
      viewport.removeEventListener("scroll", update)
      resizeObserver.disconnect()
      mutationObserver.disconnect()
    }
  }, [viewport])

  const scrollLeft = useCallback(() => {
    viewport?.scrollBy({ left: -scrollAmount, behavior: "smooth" })
  }, [viewport, scrollAmount])

  const scrollRight = useCallback(() => {
    viewport?.scrollBy({ left: scrollAmount, behavior: "smooth" })
  }, [viewport, scrollAmount])

  return {
    wrapperRef: setWrapper,
    canScrollLeft,
    canScrollRight,
    scrollLeft,
    scrollRight,
  }
}
