import { useEffect, useState } from "react"

export const useNetworkStatus = () => {
  const [isConnected, setIsConnected] = useState<boolean>(
    typeof navigator !== "undefined" ? navigator.onLine : true
  )

  useEffect(() => {
    const handleOnline = () => setIsConnected(true)
    const handleOffline = () => setIsConnected(false)

    window.addEventListener("online", handleOnline)
    window.addEventListener("offline", handleOffline)

    return () => {
      window.removeEventListener("online", handleOnline)
      window.removeEventListener("offline", handleOffline)
    }
  }, [])

  const isOffline = !isConnected

  return {
    isOffline,
    isOnline: isConnected,
    isConnected,
    isInternetReachable: isConnected,
  }
}
