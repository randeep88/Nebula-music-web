"use client"

type Props = {
  from?: string
  height?: number
  className?: string
}

const THIN_SPREAD_STOPS: [number, number][] = [
  [0, 95],
  [12, 65],
  [28, 38],
  [48, 20],
  [70, 8],
  [88, 2],
  [100, 0],
]

const GradientOverlay = ({
  from = "#000000",
  height = 280,
  className = "",
}: Props) => {
  const background = `linear-gradient(to bottom, ${THIN_SPREAD_STOPS.map(
    ([pos, alpha]) =>
      `color-mix(in srgb, ${from} ${alpha}%, transparent) ${pos}%`
  ).join(", ")})`

  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-x-0 top-0 z-10 ${className}`}
      style={{ height, background }}
    />
  )
}

export default GradientOverlay
