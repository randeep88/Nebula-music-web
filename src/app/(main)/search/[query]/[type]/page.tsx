"use client"

import { Suspense, useEffect } from "react"
import TopTabs from "@/src/components/TopTabs"
import { usePlayerStore } from "@/src/store/usePlayerStore"
import GenreCard from "@/src/components/GenreCard"
import { ScrollArea } from "panelui-web"

export const HardCodedtrendingSearches = [
  {
    title: "Sidhu Moose Wala",
    type: "artist",
    query: "Sidhu Moose Wala",
    color: "#E6B422",
  },
  {
    title: "Karan Aujla",
    type: "artist",
    query: "Karan Aujla",
    color: "#E56B3F",
  },
  {
    title: "Arijit Singh",
    type: "artist",
    query: "Arijit Singh",
    color: "#A78BFA",
  },
  {
    title: "AUJLA SZN 1",
    type: "album",
    query: "AUJLA SZN 1",
    color: "#F59E0B",
  },
  {
    title: "Moosetape",
    type: "album",
    query: "Moosetape",
    color: "#22A06B",
  },
  {
    title: "Aashiqui 2",
    type: "album",
    query: "Aashiqui 2",
    color: "#EC4899",
  },
  {
    title: "Punjabi Hits",
    type: "playlist",
    query: "Punjabi Hits",
    color: "#06B6D4",
  },
  {
    title: "Bollywood Romance",
    type: "playlist",
    query: "Bollywood Romance",
    color: "#F472B6",
  },
]

const genres = [
  {
    label: "Punjabi",
    query: "Punjabi Songs",
    color: "#1C4A1C",
    image:
      "https://c.saavncdn.com/artists/Sidhu_Moose_Wala_004_20250617183705_500x500.jpg",
  },
  {
    label: "Haryanvi",
    query: "Haryanvi Songs",
    color: "#4A3800",
    image:
      "https://c.saavncdn.com/artists/Dhanda_Nyoliwala_000_20240820133551_500x500.jpg",
  },
  {
    label: "90s",
    query: "90s Hits",
    color: "#3D2600",
    image:
      "https://i.pinimg.com/736x/b6/98/15/b698157059ced25133b26c6a4cbe8a16.jpg",
  },
  {
    label: "Indie",
    query: "Indian Indie Songs",
    color: "#243B35",
    image:
      "https://i.pinimg.com/736x/da/77/60/da77600c7c33b669b37696748a7c27fe.jpg",
  },
  {
    label: "English",
    query: "English Songs",
    color: "#0A1F4A",
    image:
      "https://c.saavncdn.com/artists/Billie_Eilish_20190211151539_500x500.jpg",
  },
  {
    label: "Sad",
    query: "Sad Songs",
    color: "#151528",
    image:
      "https://thumbs.dreamstime.com/b/anime-style-portrait-girl-headphones-eps-vector-format-90321795.jpg?w=768",
  },
  {
    label: "Party",
    query: "Party Songs",
    color: "#4A004A",
    image:
      "https://c.saavncdn.com/artists/Yo_Yo_Honey_Singh_002_20221216102650_500x500.jpg",
  },
  {
    label: "Romantic",
    query: "Romantic Songs",
    color: "#4A0A1E",
    image: "https://thumbs.dreamstime.com/b/romantic-couple-7700160.jpg?w=768",
  },
  {
    label: "Workout",
    query: "Workout Songs",
    color: "#4A1A00",
    image:
      "https://thumbs.dreamstime.com/b/muscle-athlete-man-gym-making-pull-up-elevations-bodybuilder-training-57930636.jpg?w=992",
  },
  {
    label: "Lofi",
    query: "Lofi Songs",
    color: "#0A2A35",
    image:
      "https://c.saavncdn.com/artists/Vishal_Mishra_005_20251120085316_500x500.jpg",
  },
]

import { useParams, usePathname, useRouter } from "next/navigation"

export const SearchContent = () => {
  const params = useParams<{ query?: string; type?: string }>()
  const router = useRouter()

  const path = usePathname()
  const isSearch = path === "/search"

  const q = (params.query ?? "").trim()
  const setSearchQuery = usePlayerStore((s) => s.setSearchQuery)

  useEffect(() => {
    setSearchQuery(q)
  }, [q, setSearchQuery])

  const handleGenreClick = (query: string) => {
    router.push(`/search/${encodeURIComponent(query)}/all`)
  }

  if (isSearch) {
    return (
      <div className="mt-10 lg:px-10 px-3">
        <h1 className="mb-5 text-2xl font-bold">Browse all</h1>

        <div className="grid grid-cols-4 gap-5">
          {genres.map((item, i) => (
            <GenreCard
              key={i}
              item={item}
              onClick={() => handleGenreClick(item.query)}
            />
          ))}
        </div>
      </div>
    )
  }

  return (
    <ScrollArea className="h-full">
      <TopTabs
        renderHeader={(tabs) => (
          <header className="sticky top-0 z-10 flex shrink-0 items-center gap-2 bg-secondary lg:p-5 p-3">
            {tabs}
          </header>
        )}
        renderContent={(content) => (
          <div className="min-h-0 flex-1">{content}</div>
        )}
      />
    </ScrollArea>
  )
}

const SearchPage = () => (
  <Suspense fallback={null}>
    <SearchContent />
  </Suspense>
)

export default SearchPage
