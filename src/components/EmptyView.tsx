"use client"

import { ReactNode } from "react"
import { Search } from "lucide-react"
import { Button } from "panelui-web"

export type EmptyAction = {
  label: string
  onPress: () => void
  icon?: ReactNode
  variant?: "primary" | "secondary" | "outline" | "ghost"
  disabled?: boolean
}

type EmptyViewProps = {
  title: string
  description?: string
  icon?: ReactNode
  hint?: string
  hintIcon?: ReactNode
  actions?: EmptyAction[]
  fill?: boolean
  className?: string
}

const EmptyView = ({
  title,
  description,
  icon,
  hint,
  hintIcon,
  actions,
  fill = false,
  className = "",
}: EmptyViewProps) => (
  <div
    className={`flex w-full flex-col items-center justify-center px-6 text-center ${
      fill ? "h-full flex-1" : "py-20"
    } ${className}`.trim()}
  >
    {/* Icon Badge */}
    <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white">
      {icon ?? <Search className="h-4.5 w-4.5" />}
    </div>

    {/* Title & Description */}
    <h3 className="text-base font-semibold text-white">{title}</h3>
    {description ? (
      <p className="mt-1 max-w-sm text-sm leading-relaxed text-neutral-400">
        {description}
      </p>
    ) : null}

    {/* Optional Hint Pill */}
    {hint ? (
      <div className="mt-5 mb-3 inline-flex max-w-full items-center gap-1.5 rounded-full bg-neutral-800/90 px-3 py-1.5">
        {hintIcon}
        <span className="truncate text-xs text-neutral-400">{hint}</span>
      </div>
    ) : null}

    {/* Action Buttons */}
    {actions && actions.length > 0 ? (
      <div
        className={`flex max-w-full flex-row flex-wrap items-center justify-center gap-2 ${
          hint ? "" : "mt-4"
        }`}
      >
        {actions.map((action, index) => {
          const variant =
            action.variant ?? (index === 0 ? "primary" : "secondary")

          return (
            <Button
              key={action.label}
              type="button"
              disabled={action.disabled}
              onClick={action.onPress}
            >
              {action.icon}
              <span>{action.label}</span>
            </Button>
          )
        })}
      </div>
    ) : null}
  </div>
)

export const Empty = ({
  label,
  description,
}: {
  label: string
  description?: string
}) => (
  <EmptyView
    title={`No ${label} found`}
    description={description ?? "Try adjusting your search or filters."}
  />
)

export default EmptyView
