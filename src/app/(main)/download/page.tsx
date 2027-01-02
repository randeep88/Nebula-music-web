"use client"

import { QRCodeSVG } from "qrcode.react"
import {
  AlertTriangle,
  Download,
  Monitor,
  ScanQrCode,
  Smartphone,
} from "lucide-react"
import Link from "next/link"
import { ScrollArea } from "panelui-web"
import { useSearchParams } from "next/navigation"
import { openInApp } from "@/src/lib/nebulaLinks"

const Android = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...props} preserveAspectRatio="xMidYMid" viewBox="0 0 256 150">
    <path
      fill="#00ee9f"
      d="M255.285 143.47c-.084-.524-.164-1.042-.251-1.56a128.119 128.119 0 0 0-12.794-38.288 128.778 128.778 0 0 0-23.45-31.86 129.166 129.166 0 0 0-22.713-18.005c.049-.08.09-.168.14-.25 2.582-4.461 5.172-8.917 7.755-13.38l7.576-13.068c1.818-3.126 3.632-6.26 5.438-9.386a11.776 11.776 0 0 0 .662-10.484 11.668 11.668 0 0 0-4.823-5.536 11.85 11.85 0 0 0-5.004-1.61 11.963 11.963 0 0 0-2.218.018 11.738 11.738 0 0 0-8.968 5.798c-1.814 3.127-3.628 6.26-5.438 9.386l-7.576 13.069c-2.583 4.462-5.173 8.918-7.755 13.38-.282.487-.567.973-.848 1.467-.392-.157-.78-.313-1.172-.462-14.24-5.43-29.688-8.4-45.836-8.4-.442 0-.879 0-1.324.006-14.357.143-28.152 2.64-41.022 7.12a119.434 119.434 0 0 0-4.42 1.642c-.262-.455-.532-.911-.79-1.367-2.583-4.462-5.173-8.918-7.755-13.38L65.123 15.25c-1.818-3.126-3.632-6.259-5.439-9.386A11.736 11.736 0 0 0 48.5.048 11.71 11.71 0 0 0 43.49 1.66a11.716 11.716 0 0 0-4.077 4.063c-.281.474-.532.967-.742 1.473a11.808 11.808 0 0 0-.365 8.188c.259.786.594 1.554 1.023 2.296a3973.32 3973.32 0 0 1 5.439 9.386c2.53 4.357 5.054 8.713 7.58 13.069 2.582 4.462 5.168 8.918 7.75 13.38.02.038.046.075.065.112A129.184 129.184 0 0 0 45.32 64.38a129.693 129.693 0 0 0-22.2 24.015 127.737 127.737 0 0 0-9.34 15.24 128.238 128.238 0 0 0-10.843 28.764 130.743 130.743 0 0 0-1.951 9.524c-.087.518-.167 1.042-.247 1.56A124.978 124.978 0 0 0 0 149.118h256c-.205-1.891-.449-3.77-.734-5.636l.019-.012Z"
    />
    <path
      fill="#202124"
      d="M194.59 113.712c5.122-3.41 5.867-11.3 1.661-17.62-4.203-6.323-11.763-8.682-16.883-5.273-5.122 3.41-5.868 11.3-1.662 17.621 4.203 6.322 11.764 8.682 16.883 5.272ZM78.518 108.462c4.206-6.321 3.46-14.21-1.662-17.62-5.123-3.41-12.68-1.05-16.886 5.27-4.203 6.323-3.458 14.212 1.662 17.622 5.122 3.41 12.683 1.05 16.886-5.272Z"
    />
  </svg>
)

const APK_URL =
  "https://github.com/randeep88/Nebula-v3/releases/download/v3.1.1/Nebula-v3.1.1.apk"

const DownloadAppPage = () => {
  const trackId = useSearchParams().get("track")
  return (
    <ScrollArea className="flex min-h-[calc(100vh-8rem)] flex-col justify-center text-white sm:px-8">
      {/* Header */}
      <div className="mb-10 pt-10 text-center">
        <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-2xl bg-primary/10">
          <Android className="size-10" />
        </div>

        <p className="mb-2 text-[11px] font-semibold text-primary uppercase">
          Android Exclusive · v3
        </p>

        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Get Nebula on Android
        </h1>

        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
          Stream without limits, download tracks offline, and take your music
          everywhere.
        </p>
      </div>

      {trackId && (
        <div className="mx-auto mb-6 flex max-w-4xl flex-col items-center gap-3 rounded-2xl bg-primary/10 p-5 text-center">
          <p className="text-sm text-white/80">
            Open this song in the Nebula app if it is already installed.
          </p>
          <button
            type="button"
            onClick={() => openInApp(trackId)}
            className="rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-black"
          >
            Open in Nebula
          </button>
        </div>
      )}

      {/* Download Options Grid */}
      <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
        {/* Direct APK Download Card */}
        <div className="flex flex-col justify-between rounded-3xl bg-white/5 p-6 sm:p-8">
          <div>
            <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Monitor size={24} />
            </div>

            <h2 className="text-lg font-semibold">Direct APK Download</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Download the Nebula v3 installer directly to your phone or
              computer and open it to install.
            </p>
          </div>

          <div className="mt-8">
            <Link
              target="_blank"
              href={APK_URL}
              download="Nebula-v3.apk"
              className="inline-flex w-full items-center justify-center gap-2.5 rounded-2xl bg-primary p-2 text-sm font-semibold text-black transition hover:bg-primary/90 active:scale-97"
            >
              <Download size={18} />
              Download APK
            </Link>
            <p className="mt-3 text-center text-xs text-muted-foreground">
              Android 8.0 or higher required
            </p>
          </div>
        </div>

        {/* QR Code Card */}
        <div className="flex flex-col items-center justify-between rounded-3xl bg-white/5 p-6 text-center sm:p-8">
          <div className="flex items-center gap-2">
            <ScanQrCode size={18} className="text-primary" />
            <h2 className="text-lg font-semibold">Scan with your phone</h2>
          </div>

          <div className="my-6 rounded-2xl bg-white p-3.5 shadow-lg">
            <QRCodeSVG
              value={APK_URL}
              size={172}
              level="M"
              marginSize={2}
              bgColor="#ffffff"
              fgColor="#111111"
            />
          </div>

          <div className="flex items-start gap-2 text-left">
            <Smartphone size={16} className="mt-0.5 shrink-0 text-primary" />
            <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">
              Open your phone camera, scan this QR code, and download Nebula
              directly to your Android device.
            </p>
          </div>
        </div>
      </div>

      {/* Security Warning */}
      <div className="mx-auto mt-6 max-w-4xl rounded-2xl bg-amber-400/5 p-4">
        <div className="flex items-start gap-3">
          <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-400" />
          <p className="text-xs leading-relaxed text-white/65 sm:text-sm">
            <span className="font-semibold text-amber-300">
              Security Notice:
            </span>{" "}
            Nebula is distributed outside Google Play, so Android may prompt you
            to allow &ldquo;Install unknown apps&rdquo; from your browser. Only
            proceed if you trust this official release source.
          </p>
        </div>
      </div>

      {/* Footer */}
      <p className="mt-8 pb-10 text-center text-[11px] tracking-wider text-muted-foreground uppercase">
        Made for Android · Nebula
      </p>
    </ScrollArea>
  )
}

export default DownloadAppPage
