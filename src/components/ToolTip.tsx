"use client"

import type { ReactElement, ReactNode } from "react"
import { Tooltip } from "@/components/panelui/tooltip"

type Side = "top" | "bottom" | "left" | "right"

type Props = {
  text?: ReactNode
  title?: ReactNode
  description?: ReactNode
  footer?: ReactNode
  children: ReactElement
  side?: Side
  align?: "start" | "center" | "end"
  sideOffset?: number
  width?: number
  show?: boolean
}

const WithTooltip = ({
  text,
  title,
  description,
  footer,
  children,
  side = "top",
  align = "center",
  sideOffset = 6,
  width = 240,
  show = true,
}: Props) => {
  if (!show) return children

  const isRich = Boolean(title || description || footer)

  return (
    <Tooltip>
      <Tooltip.Trigger render={children} />
      <Tooltip.Content
        variant="solid"
        side={side}
        align={align}
        sideOffset={sideOffset}
        arrow={false}
        className={
          isRich
            ? "w-fit bg-muted p-2 px-3 text-white"
            : "bg-muted text-sm font-normal text-white"
        }
        // style={isRich ? { width, maxWidth: width } : undefined}
      >
        {isRich ? (
          <div className="flex flex-col">
            {title && <p className="text-[15px] text-white">{title}</p>}

            {description && (
              <p className="text-sm text-muted-foreground">{description}</p>
            )}

            {footer && (
              <div className="mt-2 border-t border-white/10 pt-2 text-xs text-white/60">
                {footer}
              </div>
            )}
          </div>
        ) : (
          text
        )}
      </Tooltip.Content>
    </Tooltip>
  )
}

export const TooltipProvider = ({ children }: { children: ReactNode }) => (
  <Tooltip.Provider>{children}</Tooltip.Provider>
)

export default WithTooltip
