import { useEffect, useState } from "react"

const getProxiedUrl = (uri: string) => {
  if (!uri) return ""
  if (
    uri.startsWith("/") ||
    uri.startsWith("blob:") ||
    uri.startsWith("data:") ||
    uri.includes("ik.imagekit.io") ||
    uri.includes("saavncdn.com")
  ) {
    return uri
  }
  return `/api/image-proxy?url=${encodeURIComponent(uri)}`
}

const colorCache = new Map<string, string>()

const rgbToHsl = (r: number, g: number, b: number) => {
  r /= 255
  g /= 255
  b /= 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  let h = 0
  let s = 0
  const l = (max + min) / 2

  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0)
        break
      case g:
        h = (b - r) / d + 2
        break
      case b:
        h = (r - g) / d + 4
        break
    }
    h /= 6
  }

  return [h * 360, s, l] as const
}

const hslToRgb = (h: number, s: number, l: number) => {
  h /= 360
  const hue2rgb = (p: number, q: number, t: number) => {
    if (t < 0) t += 1
    if (t > 1) t -= 1
    if (t < 1 / 6) return p + (q - p) * 6 * t
    if (t < 1 / 2) return q
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6
    return p
  }

  let r: number, g: number, b: number
  if (s === 0) {
    r = g = b = l
  } else {
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s
    const p = 2 * l - q
    r = hue2rgb(p, q, h + 1 / 3)
    g = hue2rgb(p, q, h)
    b = hue2rgb(p, q, h - 1 / 3)
  }

  return [
    Math.round(r * 255),
    Math.round(g * 255),
    Math.round(b * 255),
  ] as const
}

const extractColorFromUrl = (src: string): Promise<string> => {
  if (colorCache.has(src)) {
    return Promise.resolve(colorCache.get(src)!)
  }

  return new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = "anonymous"

    img.onload = () => {
      try {
        const size = 32
        const canvas = document.createElement("canvas")
        canvas.width = size
        canvas.height = size

        const ctx = canvas.getContext("2d", { willReadFrequently: true })
        if (!ctx) {
          resolve("#18181b")
          return
        }

        ctx.drawImage(img, 0, 0, size, size)
        const { data } = ctx.getImageData(0, 0, size, size)

        const buckets = new Map<
          string,
          { r: number; g: number; b: number; count: number; score: number }
        >()

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i]
          const g = data[i + 1]
          const b = data[i + 2]
          const a = data[i + 3]

          if (a < 128) continue

          const [, s, l] = rgbToHsl(r, g, b)
          if (l < 0.12 || l > 0.88) continue

          const key = `${Math.round(r / 24)}-${Math.round(g / 24)}-${Math.round(b / 24)}`
          const vibrancyScore = 1 + Math.pow(s, 1.5) * 6

          const existing = buckets.get(key)
          if (existing) {
            existing.r += r
            existing.g += g
            existing.b += b
            existing.count += 1
            existing.score += vibrancyScore
          } else {
            buckets.set(key, { r, g, b, count: 1, score: vibrancyScore })
          }
        }

        let bestBucket: {
          r: number
          g: number
          b: number
          count: number
          score: number
        } | null = null

        for (const bucket of buckets.values()) {
          if (!bestBucket || bucket.score > bestBucket.score) {
            bestBucket = bucket
          }
        }

        if (!bestBucket) {
          resolve("#18181b")
          return
        }

        const avgR = bestBucket.r / bestBucket.count
        const avgG = bestBucket.g / bestBucket.count
        const avgB = bestBucket.b / bestBucket.count
        const [h, s, l] = rgbToHsl(avgR, avgG, avgB)

        // Bright/neon saturation ko blunt aur rich rakhne ke liye cap karein
        const tunedS = s > 0.15 ? Math.min(0.58, Math.max(s * 0.9, 0.32)) : s
        // Lightness ko deep range me rakhein taaki bright colors aankhon me na chubhein
        const tunedL = Math.min(0.36, Math.max(0.22, l * 0.85))

        const [finalR, finalG, finalB] = hslToRgb(h, tunedS, tunedL)
        const color = `rgb(${finalR}, ${finalG}, ${finalB})`

        colorCache.set(src, color)
        resolve(color)
      } catch {
        resolve("#18181b")
      }
    }

    img.onerror = () => resolve("#18181b")
    img.src = getProxiedUrl(src)
  })
}

export const useDominantColor = (uri?: string, fallback = "#18181b") => {
  const [color, setColor] = useState<string>(() =>
    uri && colorCache.has(uri) ? colorCache.get(uri)! : fallback
  )

  useEffect(() => {
    if (!uri) {
      setColor(fallback)
      return
    }

    if (colorCache.has(uri)) {
      setColor(colorCache.get(uri)!)
      return
    }

    let cancelled = false
    extractColorFromUrl(uri).then((extracted) => {
      if (!cancelled) setColor(extracted)
    })

    return () => {
      cancelled = true
    }
  }, [uri, fallback])

  return color
}
