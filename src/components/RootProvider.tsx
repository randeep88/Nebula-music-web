"use client"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"

import { NavRail, Toast, Tooltip } from "panelui-web"
import { ThemeProvider } from "./theme-provider"
import { NowPlayingTitle } from "./NowPlayingTitle"

const queryClient = new QueryClient()

const RootProvider = ({ children }: { children: any }) => {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider forcedTheme="dark">
        <Tooltip.Provider>
          <Toast.Provider position="top-right" effect="type">
            <NavRail.Provider
              defaultCollapsed={false}
              shortcutKey="b"
              className="flex min-h-0 flex-1 flex-col"
            >
              <main className="flex min-h-screen flex-col">
                <NowPlayingTitle />
                {children}
              </main>
            </NavRail.Provider>
          </Toast.Provider>
        </Tooltip.Provider>
      </ThemeProvider>
    </QueryClientProvider>
  )
}

export default RootProvider
