"use client"

import { useMemo, type ReactNode } from "react"
import { Menu } from "@/components/panelui/menu"

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  position: { x: number; y: number }
  children: ReactNode
  className?: string
}

const ContextMenu = ({
  open,
  onOpenChange,
  position,
  children,
  className = "w-60",
}: Props) => {
  const anchor = useMemo(
    () => ({
      getBoundingClientRect: () => new DOMRect(position.x, position.y, 0, 0),
    }),
    [position.x, position.y]
  )

  return (
    <Menu open={open} onOpenChange={onOpenChange}>
      <Menu.Content
        anchor={anchor}
        onClick={(e) => e.stopPropagation()}
        onContextMenu={(e) => {
          e.preventDefault()
          e.stopPropagation()
        }}
        className={className}
      >
        {children}
      </Menu.Content>
    </Menu>
  )
}

export default ContextMenu
