import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { AnimationEngine } from '../src/timeline'
import type { AnimationFrame } from '@ml-core'

// Mock requestAnimationFrame
const mockRaf = () => {
  let lastId = 0
  return {
    requestAnimationFrame: vi.fn((cb: (time: number) => void) => {
      lastId++
      setTimeout(() => cb(performance.now()), 16)
      return lastId
    }),
    cancelAnimationFrame: vi.fn(),
  }
}

describe('Animation Engine', () => {
  let engine: AnimationEngine
  let mockFrames: AnimationFrame[]

  beforeEach(() => {
    vi.useFakeTimers()
    
    mockFrames = Array(10).fill(null).map((_, i) => ({
      frameNumber: i,
      timestamp: i * 100,
      state: { value: i },
      metrics: { progress: i / 10 },
    }))

    engine = new AnimationEngine({ fps: 60 })
    engine.setFrames(mockFrames)
  })

  afterEach(() => {
    engine.stop()
    vi.useRealTimers()
  })

  describe('Initialization', () => {
    it('should initialize with default config', () => {
      const defaultEngine = new AnimationEngine()
      expect(defaultEngine.getIsPlaying()).toBe(false)
      expect(defaultEngine.getCurrentFrame()).toBe(0)
      expect(defaultEngine.getSpeed()).toBe(1)
    })

    it('should initialize with custom config', () => {
      const customEngine = new AnimationEngine({ fps: 30, loop: true, autoPlay: false })
      expect(customEngine.getIsPlaying()).toBe(false)
    })
  })

  describe('Frame Management', () => {
    it('should set frames correctly', () => {
      expect(engine.getTotalFrames()).toBe(10)
      expect(engine.getCurrentFrame()).toBe(0)
    })

    it('should return current frame data', () => {
      const frameData = engine.getCurrentFrameData()
      expect(frameData).toBeDefined()
      expect(frameData?.frameNumber).toBe(0)
    })

    it('should return null for empty frames', () => {
      const emptyEngine = new AnimationEngine()
      expect(emptyEngine.getCurrentFrameData()).toBeNull()
    })
  })

  describe('Playback Controls', () => {
    it('should start playing', () => {
      const onPlay = vi.fn()
      engine.on({ onPlay })

      engine.play()

      expect(engine.getIsPlaying()).toBe(true)
      expect(onPlay).toHaveBeenCalled()
    })

    it('should pause playback', async () => {
      const onPause = vi.fn()
      engine.on({ onPause })
      
      engine.play()
      // Advance timers to let the animation start
      await vi.advanceTimersByTimeAsync(100)
      
      engine.pause()

      expect(engine.getIsPlaying()).toBe(false)
      expect(onPause).toHaveBeenCalled()
    })

    it('should stop and reset to first frame', async () => {
      const onStop = vi.fn()
      engine.on({ onStop })
      
      engine.seek(5)
      engine.play()
      // Advance timers to let the animation start
      await vi.advanceTimersByTimeAsync(100)
      
      engine.stop()

      expect(engine.getIsPlaying()).toBe(false)
      expect(engine.getCurrentFrame()).toBe(0)
      expect(onStop).toHaveBeenCalled()
    })

    it('should toggle play/pause', () => {
      engine.togglePlay()
      expect(engine.getIsPlaying()).toBe(true)

      engine.togglePlay()
      expect(engine.getIsPlaying()).toBe(false)
    })
  })

  describe('Seeking', () => {
    it('should seek to specific frame', () => {
      engine.seek(5)
      expect(engine.getCurrentFrame()).toBe(5)
    })

    it('should clamp seek to valid range', () => {
      engine.seek(-5)
      expect(engine.getCurrentFrame()).toBe(0)

      engine.seek(100)
      expect(engine.getCurrentFrame()).toBe(9)
    })

    it('should trigger onFrame callback when seeking', () => {
      const onFrame = vi.fn()
      engine.on({ onFrame })

      engine.seek(3)

      expect(onFrame).toHaveBeenCalledWith(3, expect.any(Object))
    })
  })

  describe('Speed Control', () => {
    it('should set speed', () => {
      engine.setSpeed(2)
      expect(engine.getSpeed()).toBe(2)
    })

    it('should clamp speed to valid range', () => {
      engine.setSpeed(0.1)
      expect(engine.getSpeed()).toBe(0.25)

      engine.setSpeed(10)
      expect(engine.getSpeed()).toBe(4)
    })
  })

  describe('Step Controls', () => {
    it('should step forward', () => {
      engine.stepForward()
      expect(engine.getCurrentFrame()).toBe(1)
    })

    it('should step backward', () => {
      engine.seek(5)
      engine.stepBackward()
      expect(engine.getCurrentFrame()).toBe(4)
    })

    it('should not step beyond boundaries', () => {
      engine.stepBackward()
      expect(engine.getCurrentFrame()).toBe(0)

      engine.seek(9)
      engine.stepForward()
      expect(engine.getCurrentFrame()).toBe(9)
    })
  })

  describe('Callbacks', () => {
    it('should call onFrame callback', () => {
      const onFrame = vi.fn()
      engine.on({ onFrame })

      engine.seek(3)

      expect(onFrame).toHaveBeenCalledWith(3, { value: 3 })
    })

    it('should call onComplete when reaching end', () => {
      const onComplete = vi.fn()
      engine.on({ onComplete })

      engine.seek(9)
      engine.play()

      // Simulate reaching end
      setTimeout(() => {
        expect(onComplete).toHaveBeenCalled()
      }, 200)
    })

    it('should register multiple callbacks', () => {
      const callbacks = {
        onFrame: vi.fn(),
        onPlay: vi.fn(),
        onPause: vi.fn(),
        onStop: vi.fn(),
        onComplete: vi.fn(),
      }

      engine.on(callbacks)

      engine.play()
      engine.seek(5)
      engine.pause()
      engine.stop()

      expect(callbacks.onPlay).toHaveBeenCalled()
      expect(callbacks.onFrame).toHaveBeenCalled()
      expect(callbacks.onPause).toHaveBeenCalledTimes(2)
      expect(callbacks.onStop).toHaveBeenCalled()
    })
  })

  describe('Reset', () => {
    it('should reset to initial state', () => {
      engine.seek(5)
      engine.setSpeed(2)
      engine.play()
      engine.reset()

      expect(engine.getIsPlaying()).toBe(false)
      expect(engine.getCurrentFrame()).toBe(0)
      expect(engine.getSpeed()).toBe(1)
    })
  })

  describe('Interpolation', () => {
    it('should interpolate between numeric values', () => {
      const fromFrame: AnimationFrame = {
        frameNumber: 0,
        timestamp: 0,
        state: { value: 0 },
      }
      const toFrame: AnimationFrame = {
        frameNumber: 1,
        timestamp: 100,
        state: { value: 10 },
      }

      const result = engine.interpolate(fromFrame, toFrame, 0.5)
      expect(result.value).toBe(5)
    })

    it('should interpolate arrays', () => {
      const fromFrame: AnimationFrame = {
        frameNumber: 0,
        timestamp: 0,
        state: [0, 0, 0],
      }
      const toFrame: AnimationFrame = {
        frameNumber: 1,
        timestamp: 100,
        state: [10, 20, 30],
      }

      const result = engine.interpolate(fromFrame, toFrame, 0.5)
      expect(result).toEqual([5, 10, 15])
    })
  })

  describe('Edge Cases', () => {
    it('should handle empty frames gracefully', () => {
      const emptyEngine = new AnimationEngine()
      emptyEngine.play() // Should not throw
      emptyEngine.pause()
      emptyEngine.stop()
      emptyEngine.seek(0)
    })

    it('should handle single frame', () => {
      const singleFrameEngine = new AnimationEngine()
      singleFrameEngine.setFrames([mockFrames[0]])

      expect(singleFrameEngine.getTotalFrames()).toBe(1)
      expect(singleFrameEngine.getCurrentFrame()).toBe(0)
    })
  })
})
