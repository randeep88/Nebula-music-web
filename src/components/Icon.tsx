import { CSSProperties } from "react"

type IconProps = {
  name: string
  size?: number
  filled?: boolean
  className?: string
  sx?: CSSProperties
  onClick?: React.MouseEventHandler<HTMLSpanElement>
}

export function Icon({
  name,
  size = 24,
  filled = false,
  className = "",
  sx,
  onClick,
}: IconProps) {
  return (
    <span
      onClick={onClick}
      style={{
        fontSize: size,
        fontVariationSettings: `'FILL' ${filled ? 1 : 0}, 'wght' 300, 'GRAD' 0, 'opsz' ${size}`,
        ...sx,
      }}
      className={`material-symbols-rounded inline-flex shrink-0 items-center justify-center leading-none select-none ${
        onClick ? "cursor-pointer" : ""
      } ${className}`}
    >
      {name}
    </span>
  )
}
