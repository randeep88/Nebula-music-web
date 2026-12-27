"use client"

import TabContent from "./TabContent"
import { useParams, useRouter } from "next/navigation"

const TOPTABS = [
  { label: "All", value: "all" },
  { label: "Songs", value: "songs" },
  { label: "Artists", value: "artists" },
  { label: "Albums", value: "albums" },
  { label: "Playlists", value: "playlists" },
]

type TopTabsProps = {
  renderHeader: (tabs: React.ReactNode) => React.ReactNode
  renderContent: (content: React.ReactNode) => React.ReactNode
}

const TopTabs = ({ renderHeader, renderContent }: TopTabsProps) => {
  const router = useRouter()
  const { query, type } = useParams<{ query: string; type: string }>()

  return (
    <div className="flex flex-col gap-3">
      {renderHeader(
        <>
          {TOPTABS.map((item) => {
            const isActive = item.value === type

            return (
              <button
                key={item.value}
                className={`cursor-pointer rounded-full px-3 py-1.5 text-sm transition-all ${
                  isActive
                    ? "bg-primary text-black"
                    : "bg-white/10 hover:bg-white/15 hover:text-white active:bg-white/20"
                }`}
                onClick={() => {
                  if (isActive) return

                  router.push(
                    `/search/${encodeURIComponent(decodeURIComponent(query))}/${item.value}`
                  )
                }}
                color="info"
              >
                {item.label}
              </button>
            )
          })}
        </>
      )}
      <div className="h-full w-full">
        {renderContent(<TabContent type={type || "all"} />)}
      </div>
    </div>
  )
}

export default TopTabs
