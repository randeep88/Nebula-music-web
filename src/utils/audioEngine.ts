import { WebTrack } from "@/src/utils/songToTrack"

type EngineCallbacks = {
  onPlay: () => void
  onPause: () => void
  onBuffering: (isBuffering: boolean) => void
  onDurationChange: (duration: number) => void
  onTimeUpdate: (position: number) => void
  onEnded: () => void
  onNext: () => void
  onPrevious: () => void
  onSeek: (seconds: number) => void
}

class AudioEngine {
  private audio: HTMLAudioElement | null = null
  private callbacks: EngineCallbacks | null = null
  private lastEmitTime = 0

  init(callbacks: EngineCallbacks, initialVolume = 1) {
    this.callbacks = callbacks
    if (this.audio || typeof window === "undefined") return

    const audio = new Audio()
    audio.preload = "auto"
    audio.volume = initialVolume

    audio.addEventListener("play", () => {
      this.callbacks?.onPlay()
      if ("mediaSession" in navigator) {
        navigator.mediaSession.playbackState = "playing"
      }
    })

    audio.addEventListener("pause", () => {
      this.callbacks?.onPause()
      if ("mediaSession" in navigator) {
        navigator.mediaSession.playbackState = "paused"
      }
    })

    audio.addEventListener("waiting", () => this.callbacks?.onBuffering(true))
    audio.addEventListener("canplay", () => this.callbacks?.onBuffering(false))

    audio.addEventListener("loadedmetadata", () => {
      const dur = Number.isFinite(audio.duration) ? audio.duration : 0
      this.callbacks?.onDurationChange(dur)
    })

    // Throttled timeupdate (~250ms)
    audio.addEventListener("timeupdate", () => {
      const now = performance.now()
      if (now - this.lastEmitTime < 250) return
      this.lastEmitTime = now

      const pos = audio.currentTime || 0
      this.callbacks?.onTimeUpdate(pos)

      if (
        "mediaSession" in navigator &&
        Number.isFinite(audio.duration) &&
        audio.duration > 0
      ) {
        try {
          navigator.mediaSession.setPositionState({
            duration: audio.duration,
            playbackRate: audio.playbackRate,
            position: Math.min(pos, audio.duration),
          })
        } catch {}
      }
    })

    audio.addEventListener("ended", () => {
      this.callbacks?.onEnded()
    })

    // Lock-screen & Keyboard Media Controls
    if ("mediaSession" in navigator) {
      navigator.mediaSession.setActionHandler("play", () => this.play())
      navigator.mediaSession.setActionHandler("pause", () => this.pause())
      navigator.mediaSession.setActionHandler("previoustrack", () =>
        this.callbacks?.onPrevious()
      )
      navigator.mediaSession.setActionHandler("nexttrack", () =>
        this.callbacks?.onNext()
      )
      navigator.mediaSession.setActionHandler("seekto", (details) => {
        if (details.seekTime !== undefined) {
          this.callbacks?.onSeek(details.seekTime)
        }
      })
    }

    this.audio = audio
  }

  load(track: WebTrack) {
    if (!this.audio) return
    this.syncMediaSession(track)
    if (this.audio.src !== track.url) {
      this.audio.src = track.url
      this.audio.load()
    }
  }

  async play() {
    if (!this.audio) return
    try {
      await this.audio.play()
    } catch (err) {
      console.warn("Playback prevented:", err)
      this.callbacks?.onPause()
    }
  }

  pause() {
    this.audio?.pause()
  }

  seek(seconds: number) {
    if (!this.audio) return
    this.audio.currentTime = Math.max(0, seconds)
    this.lastEmitTime = 0 // Immediate UI update allow karein
  }

  setVolume(vol: number) {
    if (this.audio) {
      this.audio.volume = Math.max(0, Math.min(1, vol))
    }
  }

  getCurrentTime() {
    return this.audio?.currentTime || 0
  }

  hasSource() {
    return Boolean(this.audio?.src)
  }

  reset() {
    if (this.audio) {
      this.audio.pause()
      this.audio.removeAttribute("src")
      this.audio.load()
    }
    this.syncMediaSession(null)
  }

  private syncMediaSession(track: WebTrack | null) {
    if (typeof window === "undefined" || !("mediaSession" in navigator)) return

    if (!track) {
      navigator.mediaSession.metadata = null
      return
    }

    navigator.mediaSession.metadata = new MediaMetadata({
      title: track.title || "Unknown Title",
      artist: track.artist || "Unknown Artist",
      artwork: track.artwork
        ? [
            { src: track.artwork, sizes: "96x96", type: "image/png" },
            { src: track.artwork, sizes: "256x256", type: "image/png" },
            { src: track.artwork, sizes: "512x512", type: "image/png" },
          ]
        : [],
    })
  }
}

export const audioEngine = new AudioEngine()