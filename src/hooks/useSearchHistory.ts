import { useCallback, useEffect, useState } from "react"

const KEY = "searchHistory"
const MAX_ITEMS = 10

export const useSearchHistory = () => {
  const [history, setHistory] = useState<string[]>([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY)
      if (raw) setHistory(JSON.parse(raw))
    } catch {}
    setLoaded(true)
  }, [])

  useEffect(() => {
    if (!loaded) return
    try {
      localStorage.setItem(KEY, JSON.stringify(history))
    } catch {}
  }, [history, loaded])

  const addToHistory = useCallback((query: string) => {
    const q = query.trim()
    if (!q) return
    setHistory((prev) =>
      [q, ...prev.filter((i) => i.toLowerCase() !== q.toLowerCase())].slice(
        0,
        MAX_ITEMS
      )
    )
  }, [])

  const removeFromHistory = useCallback((query: string) => {
    setHistory((prev) => prev.filter((i) => i !== query))
  }, [])

  const clearHistory = useCallback(() => setHistory([]), [])

  return { history, addToHistory, removeFromHistory, clearHistory }
}
