import type { AnimationFrame } from '@enjoy-ml/ml-core'

/**
 * Animation Engine Configuration
 */
export interface AnimationEngineConfig {
  fps?: number
  loop?: boolean
  autoPlay?: boolean
}

/**
 * Animation Engine Callbacks
 */
export interface AnimationCallbacks {
  onFrame?: (frame: number, state: any) => void
  onPlay?: () => void
  onPause?: () => void
  onStop?: () => void
  onComplete?: () => void
}

/**
 * Timeline-based Animation Engine
 * Provides precise control over simulation playback
 */
export class AnimationEngine {
  private frames: AnimationFrame[] = []
  private currentFrame: number = 0
  private isPlaying: boolean = false
  private speed: number = 1
  private loop: boolean = false
  private fps: number = 20
  private animationId: number | null = null
  private lastFrameTime: number = 0
  private callbacks: AnimationCallbacks = {}

  constructor(config?: AnimationEngineConfig) {
    this.fps = config?.fps || 20
    this.loop = config?.loop || false
  }

  /**
   * Set animation frames
   */
  setFrames(frames: AnimationFrame[]): void {
    this.frames = frames
    this.currentFrame = 0
  }

  /**
   * Register callbacks
   */
  on(callbacks: AnimationCallbacks): void {
    this.callbacks = { ...this.callbacks, ...callbacks }
  }

  /**
   * Start playback
   */
  play(): void {
    if (this.frames.length === 0 || this.isPlaying) return

    this.isPlaying = true
    this.lastFrameTime = performance.now()
    this.callbacks.onPlay?.()
    this.animate()
  }

  /**
   * Pause playback
   */
  pause(): void {
    this.isPlaying = false
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId)
      this.animationId = null
    }
    this.callbacks.onPause?.()
  }

  /**
   * Stop and reset to first frame
   */
  stop(): void {
    this.pause()
    this.currentFrame = 0
    this.callbacks.onStop?.()
    this.renderFrame(0)
  }

  /**
   * Seek to specific frame
   */
  seek(frame: number): void {
    const targetFrame = Math.max(0, Math.min(frame, this.frames.length - 1))
    this.currentFrame = targetFrame
    this.renderFrame(targetFrame)
  }

  /**
   * Set playback speed
   */
  setSpeed(speed: number): void {
    this.speed = Math.max(0.25, Math.min(4, speed))
  }

  /**
   * Toggle play/pause
   */
  togglePlay(): void {
    if (this.isPlaying) {
      this.pause()
    } else {
      this.play()
    }
  }

  /**
   * Step forward one frame
   */
  stepForward(): void {
    if (this.currentFrame < this.frames.length - 1) {
      this.seek(this.currentFrame + 1)
    }
  }

  /**
   * Step backward one frame
   */
  stepBackward(): void {
    if (this.currentFrame > 0) {
      this.seek(this.currentFrame - 1)
    }
  }

  /**
   * Get current frame number
   */
  getCurrentFrame(): number {
    return this.currentFrame
  }

  /**
   * Get total frames
   */
  getTotalFrames(): number {
    return this.frames.length
  }

  /**
   * Check if playing
   */
  getIsPlaying(): boolean {
    return this.isPlaying
  }

  /**
   * Get current speed
   */
  getSpeed(): number {
    return this.speed
  }

  /**
   * Get current frame data
   */
  getCurrentFrameData(): AnimationFrame | null {
    return this.frames[this.currentFrame] || null
  }

  /**
   * Reset animation
   */
  reset(): void {
    this.pause()
    this.currentFrame = 0
    this.speed = 1
  }

  /**
   * Main animation loop
   */
  private animate = (): void => {
    if (!this.isPlaying) return

    const now = performance.now()
    const frameDelay = 1000 / this.fps / this.speed

    if (now - this.lastFrameTime >= frameDelay) {
      this.currentFrame++

      if (this.currentFrame >= this.frames.length) {
        if (this.loop) {
          this.currentFrame = 0
        } else {
          this.currentFrame = this.frames.length - 1
          this.isPlaying = false
          this.callbacks.onComplete?.()
          return
        }
      }

      this.renderFrame(this.currentFrame)
      this.lastFrameTime = now
    }

    this.animationId = requestAnimationFrame(this.animate)
  }

  /**
   * Render a specific frame
   */
  private renderFrame(frameIndex: number): void {
    const frame = this.frames[frameIndex]
    if (frame) {
      this.callbacks.onFrame?.(frameIndex, frame.state)
    }
  }

  /**
   * Interpolate between frames for smoother animation
   */
  interpolate(fromFrame: AnimationFrame, toFrame: AnimationFrame, t: number): any {
    // Simple linear interpolation for numeric values
    const interpolateValue = (a: any, b: any, factor: number): any => {
      if (typeof a === 'number' && typeof b === 'number') {
        return a + (b - a) * factor
      }
      if (Array.isArray(a) && Array.isArray(b)) {
        return a.map((val, i) => interpolateValue(val, b[i], factor))
      }
      // Handle objects with numeric properties
      if (typeof a === 'object' && typeof b === 'object' && a !== null && b !== null) {
        const result: any = {}
        for (const key in a) {
          if (typeof a[key] === 'number' && typeof b[key] === 'number') {
            result[key] = a[key] + (b[key] - a[key]) * factor
          } else {
            result[key] = factor < 0.5 ? a[key] : b[key]
          }
        }
        return result
      }
      return factor < 0.5 ? a : b
    }

    return interpolateValue(fromFrame.state, toFrame.state, t)
  }
}

/**
 * Create animation engine with React-friendly hooks
 */
export function createAnimationEngine(config?: AnimationEngineConfig): AnimationEngine {
  return new AnimationEngine(config)
}
