"use client"

import { forwardRef } from "react"
import type { ButtonHTMLAttributes, ReactNode } from "react"

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  icon: ReactNode
  active?: boolean
  hoverable?: boolean
  size?: "sm" | "md" | "lg"
}

const SIZE_CLASS = {
  sm: "size-7",
  md: "size-9",
  lg: "size-11",
} as const

const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      icon,
      active = false,
      hoverable = true,
      size = "md",
      className = "",
      disabled,
      ...props
    },
    ref
  ) => {
    const colorClass = active
      ? "text-white"
      : hoverable
        ? "text-muted-foreground hover:text-white"
        : "text-white"

    return (
      <button
        ref={ref}
        type="button"
        aria-pressed={active}
        disabled={disabled}
        className={`flex shrink-0 items-center justify-center rounded-full bg-transparent transition-all duration-150 ease-out active:scale-97 disabled:cursor-not-allowed disabled:opacity-50 ${
          disabled ? "" : "cursor-pointer"
        } ${colorClass} ${SIZE_CLASS[size]} ${className}`}
        {...props}
      >
        {icon}
      </button>
    )
  }
)

IconButton.displayName = "IconButton"

export default IconButton
