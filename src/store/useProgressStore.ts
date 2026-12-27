import { create } from "zustand"

interface ProgressState {
  position: number
  duration: number
  setPosition: (position: number) => void
  setDuration: (duration: number) => void
  resetProgress: () => void
}

export const useProgressStore = create<ProgressState>((set) => ({
  position: 0,
  duration: 0,
  setPosition: (position) => set({ position }),
  setDuration: (duration) => set({ duration }),
  resetProgress: () => set({ position: 0, duration: 0 }),
}))