import "./globals.css"
import "material-symbols/rounded.css"
import RootProvider from "../components/RootProvider"
import LastPlayedSongLoader from "@/src/components/LastPlayedSongLoader"

import localFont from "next/font/local"

const spotifyFont = localFont({
  src: [
    {
      path: "../../public/assets/fonts/SpotifyMix-Thin.ttf",
      weight: "100",
      style: "normal",
    },
    {
      path: "../../public/assets/fonts/SpotifyMix-Light.ttf",
      weight: "300",
      style: "normal",
    },
    {
      path: "../../public/assets/fonts/SpotifyMix-Regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/assets/fonts/SpotifyMix-Medium.ttf",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../public/assets/fonts/SpotifyMix-Bold.ttf",
      weight: "700",
      style: "normal",
    },
    {
      path: "../../public/assets/fonts/SpotifyMix-Extrabold.ttf",
      weight: "800",
      style: "normal",
    },
    {
      path: "../../public/assets/fonts/SpotifyMix-Black.ttf",
      weight: "900",
      style: "normal",
    },
    {
      path: "../../public/assets/fonts/SpotifyMix-Ultra.ttf",
      weight: "950",
      style: "normal",
    },
  ],
  variable: "--font-spotify",
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={spotifyFont.variable}>
      <body>
        <RootProvider>
          <LastPlayedSongLoader />
          {children}
        </RootProvider>
      </body>
    </html>
  )
}
