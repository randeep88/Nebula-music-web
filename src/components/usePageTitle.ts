"use client"

import { useEffect } from "react"
import { create } from "zustand"

type PageTitleState = {
  pageTitle: string
  setPageTitle: (title: string) => void
}

export const usePageTitleStore = create<PageTitleState>((set) => ({
  pageTitle: "Nebula",
  setPageTitle: (title) => set({ pageTitle: title }),
}))

export const usePageTitle = (title?: string | null) => {
  const setPageTitle = usePageTitleStore((s) => s.setPageTitle)

  useEffect(() => {
    if (title) setPageTitle(title)
  }, [title, setPageTitle])
}