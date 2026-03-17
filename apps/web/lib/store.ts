import { create } from 'zustand'
import type { ConceptId, AnimationFrame } from '@enjoy-ml/ml-core'

/**
 * Application State Interface
 */
interface AppState {
  // Current concept
  currentConcept: ConceptId | null

  // Parameters for current concept
  parameters: Record<string, any>

  // Simulation state
  simulationResult: any | null
  frames: AnimationFrame[]

  // Animation state
  isPlaying: boolean
  currentFrame: number
  animationSpeed: number

  // UI state
  theme: 'light' | 'dark' | 'system'
  sidebarOpen: boolean

  // Actions
  setConcept: (conceptId: ConceptId) => void
  updateParameter: (key: string, value: any) => void
  setSimulationResult: (result: any) => void
  setFrames: (frames: AnimationFrame[]) => void
  play: () => void
  pause: () => void
  stop: () => void
  seek: (frame: number) => void
  setSpeed: (speed: number) => void
  reset: () => void
  setTheme: (theme: 'light' | 'dark' | 'system') => void
  toggleSidebar: () => void
}

/**
 * Create Zustand store
 */
export const useAppStore = create<AppState>((set) => ({
  // Initial state
  currentConcept: null,
  parameters: {},
  simulationResult: null,
  frames: [],
  isPlaying: false,
  currentFrame: 0,
  animationSpeed: 1,
  theme: 'system',
  sidebarOpen: true,

  // Actions
  setConcept: (conceptId) =>
    set({
      currentConcept: conceptId,
      simulationResult: null,
      frames: [],
      isPlaying: false,
      currentFrame: 0,
    }),

  updateParameter: (key, value) =>
    set((state) => ({
      parameters: { ...state.parameters, [key]: value },
    })),

  setSimulationResult: (result) => set({ simulationResult: result }),

  setFrames: (frames) => set({ frames }),

  play: () => set({ isPlaying: true }),

  pause: () => set({ isPlaying: false }),

  stop: () =>
    set({
      isPlaying: false,
      currentFrame: 0,
    }),

  seek: (frame) => set({ currentFrame: frame }),

  setSpeed: (speed) => set({ animationSpeed: speed }),

  reset: () =>
    set({
      isPlaying: false,
      currentFrame: 0,
      simulationResult: null,
      frames: [],
    }),

  setTheme: (theme) => set({ theme }),

  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
}))

/**
 * Hook to get current frame data
 */
export const useCurrentFrame = () => {
  const frames = useAppStore((state) => state.frames)
  const currentFrame = useAppStore((state) => state.currentFrame)
  return frames[currentFrame] || null
}

/**
 * Hook to get animation state
 */
export const useAnimationState = () => {
  const isPlaying = useAppStore((state) => state.isPlaying)
  const currentFrame = useAppStore((state) => state.currentFrame)
  const animationSpeed = useAppStore((state) => state.animationSpeed)
  const frames = useAppStore((state) => state.frames)

  return {
    isPlaying,
    currentFrame,
    animationSpeed,
    totalFrames: frames.length,
    progress: frames.length > 0 ? currentFrame / (frames.length - 1) : 0,
  }
}
