"use client"

import { Button } from "panelui-web"
import { APK_URL, openInApp } from "@/src/lib/nebulaLinks"

export const OpenInNebula = ({ trackId }: { trackId: string }) => (
  <div className="flex flex-col gap-2">
    <Button className="rounded-full" onClick={() => openInApp(trackId)}>
      Nebula mein kholein
    </Button>
    {APK_URL && (
      <a href={APK_URL} className="text-sm text-neutral-400 underline">
        Android app download karein
      </a>
    )}
  </div>
)