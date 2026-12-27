"use client"

import { CalendarDays, Headphones, Users, Verified } from "lucide-react"
import { SafeImage } from "./SafeImage"
import { Icon } from "./Icon"
import { useRouter } from "next/navigation"

interface ArtistProfileCardProps {
  name: string
  id: string
  image?: string
  monthlyListeners?: number
  followers?: number
  dateOfBirth?: string
  isVerified: boolean
}

const formatCount = (value?: number) => {
  if (value == null) return null

  return new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value)
}

const ArtistProfileCard = ({
  name,
  id,
  image,
  monthlyListeners,
  followers,
  isVerified,
  dateOfBirth,
}: ArtistProfileCardProps) => {
  const validDob = dateOfBirth && !Number.isNaN(Date.parse(dateOfBirth))
  const router = useRouter()

  return (
    <div className="w-full overflow-hidden rounded-lg bg-white/5">
      {/* Artist Cover */}
      <div className="relative aspect-auto w-full overflow-hidden bg-neutral-900">
        {image ? (
          <SafeImage
            name={name}
            uri={image}
            className="h-full w-full object-cover object-center"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Headphones size={42} className="text-white/20" />
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

        <div className="absolute bottom-4 left-5">
          <p className="mb-1 flex items-center gap-1 text-sm text-white/60">
            {isVerified && (
              <Icon name="verified" filled size={20} className="text-primary" />
            )}
            {isVerified ? "Verified Artist" : "Artist"}
          </p>
          <h2
            onClick={() => router.push(`/artist/${id}`)}
            className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl cursor-pointer hover:underline"
          >
            {name}
          </h2>
        </div>
      </div>

      {/* Artist Information */}
      <div className="space-y-4 p-5">
        {monthlyListeners != null && (
          <div>
            <p className="text-2xl font-bold text-white">
              {formatCount(monthlyListeners)}
            </p>
            <p className="text-sm text-white/50">Monthly listeners</p>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          {followers != null && (
            <div className="flex items-center gap-2 rounded-full bg-white/5 px-3 py-2">
              <Users size={16} className="text-white/50" />
              <span className="text-sm font-medium text-white">
                {formatCount(followers)} followers
              </span>
            </div>
          )}

          {validDob && (
            <div className="flex items-center gap-2 rounded-full bg-white/5 px-3 py-2">
              <CalendarDays size={16} className="text-white/50" />
              <span className="text-sm font-medium text-white">
                Born{" "}
                {new Date(dateOfBirth!).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ArtistProfileCard
