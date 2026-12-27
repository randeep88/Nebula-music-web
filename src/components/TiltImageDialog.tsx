"use client"

import { Button } from "panelui-web"
import { useEffect, useState } from "react"

type Props = {
  children: React.ReactNode
  src: string
  alt?: string
}

const TiltImageDialog = ({ children, src, alt = "Artwork" }: Props) => {
  const [closing, setClosing] = useState(false)

  const handleClose = () => {
    if (closing) return

    setClosing(true)

    setTimeout(() => {
      setOpen(false)
      setClosing(false)
    }, 350)
  }
  const [open, setOpen] = useState(false)
  const [rotation, setRotation] = useState({
    x: 0,
    y: 0,
  })

  useEffect(() => {
    if (!open) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose()
    }

    document.addEventListener("keydown", handleKeyDown)
    document.body.style.overflow = "hidden"

    return () => {
      document.removeEventListener("keydown", handleKeyDown)
      document.body.style.overflow = ""
    }
  }, [open])

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()

    const x = (e.clientX - rect.left) / rect.width
    const y = (e.clientY - rect.top) / rect.height

    setRotation({
      x: (0.5 - y) * 18,
      y: (x - 0.5) * 18,
    })
  }

  const resetTilt = () => {
    setRotation({ x: 0, y: 0 })
  }

  return (
    <>
      <div onClick={() => setOpen(true)} className="cursor-pointer">
        {children}
      </div>

      {open && (
        <div
          onClick={handleClose}
          className={`fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-5 ${
            closing ? "animate-tilt-overlay-out" : "animate-tilt-overlay"
          }`}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`flex w-full max-w-[640px] flex-col items-center justify-center ${
              closing ? "animate-tilt-dialog-out" : "animate-tilt-dialog"
            }`}
            style={{ perspective: "1200px" }}
          >
            <div
              onMouseMove={handleMouseMove}
              onMouseLeave={resetTilt}
              className="w-full"
              style={{
                transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
                transition: "transform 150ms ease-out",
                transformStyle: "preserve-3d",
                willChange: "transform",
              }}
            >
              <img
                src={src}
                alt={alt}
                draggable={false}
                className="block max-h-[85vh] w-full rounded object-contain shadow-[0_30px_100px_rgba(0,0,0,0.6)]"
              />
            </div>
            <Button
              onClick={handleClose}
              size="lg"
              className="mt-5 text-base hover:bg-transparent!"
              variant="ghost"
            >
              Close
            </Button>
          </div>
        </div>
      )}
    </>
  )
}

export default TiltImageDialog
