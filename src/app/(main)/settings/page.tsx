"use client"

import { Icon } from "@/src/components/Icon"
import { useDownloadQuality } from "@/src/hooks/useDownloadQuality"
import { AudioQuality, useAudioQuality } from "@/src/store/useAudioQuality"
import { useRouter } from "next/navigation"
import { Button, Radio, RadioGroup, ScrollArea } from "panelui-web"

const qualities: {
  label: string
  value: AudioQuality
  description: string
}[] = [
  { label: "Low", value: "48kbps", description: "Data saver" },
  { label: "Medium", value: "96kbps", description: "Balanced" },
  {
    label: "High",
    value: "160kbps",
    description: "Great for everyday listening",
  },
  {
    label: "Ultra",
    value: "320kbps",
    description: "Best sound, uses more data",
  },
]

const SettingsPage = () => {
  const router = useRouter()
  const { quality: audioQuality, setQuality: setAudioQuality } =
    useAudioQuality()
  const { quality: downloadQuality, setQuality: setDownloadQuality } =
    useDownloadQuality()

  return (
    <ScrollArea className="flex-1 py-10">
      <div className="mx-auto max-w-3xl min-w-0">
        <h1 className="mb-10 text-3xl font-bold">Settings</h1>
        <div className="space-y-8">
          <div>
            <h1 className="mb-2 text-base font-bold">Profile</h1>
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Edit your profile</p>
              <Button
                onClick={() => router.push("/profile")}
                variant="outline"
                className="rounded-full"
              >
                Edit <Icon name="arrow_outward" size={18} />
              </Button>
            </div>
          </div>

          {/* Audio Streaming Quality */}
          <div>
            <h1 className="mb-2 text-base font-bold">
              Audio Streaming Quality
            </h1>
            <RadioGroup
              value={audioQuality}
              onValueChange={(val: string) =>
                setAudioQuality(val as AudioQuality)
              }
              className="gap-1"
            >
              {qualities.map((item) => (
                <div
                  key={item.value}
                  onClick={() => setAudioQuality(item.value)}
                  className="group flex w-full cursor-pointer items-center justify-between rounded-md p-2 px-3 transition-colors hover:bg-muted"
                >
                  <div className="flex items-center gap-5">
                    <Radio
                      value={item.value}
                      size="md"
                      id={`audio-${item.value}`}
                      onClick={(e: any) => e.stopPropagation()}
                      label={item.label}
                    />
                    <p className="pointer-events-none w-15 text-left text-sm text-muted-foreground transition-all group-hover:text-white">
                      {item.value}
                    </p>
                  </div>

                  <p className="pointer-events-none text-sm text-muted-foreground transition-all group-hover:text-white">
                    {item.label}
                  </p>
                </div>
              ))}
            </RadioGroup>
          </div>

          {/* Download Quality */}
          <div>
            <h1 className="mb-2 text-base font-bold">Download Quality</h1>
            <RadioGroup
              value={downloadQuality}
              onValueChange={(val: string) =>
                setDownloadQuality(val as AudioQuality)
              }
              className="gap-1"
            >
              {qualities.map((item) => (
                <div
                  key={item.value}
                  onClick={() => setDownloadQuality(item.value)}
                  className="group flex w-full cursor-pointer items-center justify-between rounded-md p-2 px-3 transition-colors hover:bg-muted"
                >
                  <div className="flex items-center gap-5">
                    <Radio
                      value={item.value}
                      size="md"
                      id={`download-${item.value}`}
                      onClick={(e: any) => e.stopPropagation()}
                      label={item.label}
                    />
                    <p className="pointer-events-none w-15 text-left text-sm text-muted-foreground transition-all group-hover:text-white">
                      {item.value}
                    </p>
                  </div>

                  <p className="pointer-events-none text-sm text-muted-foreground transition-all group-hover:text-white">
                    {item.label}
                  </p>
                </div>
              ))}
            </RadioGroup>
          </div>
        </div>
      </div>
    </ScrollArea>
  )
}

export default SettingsPage
