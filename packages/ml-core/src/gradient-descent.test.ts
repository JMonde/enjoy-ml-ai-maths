import { describe, it, expect } from 'vitest'
import { GradientDescentEngine, generateLossSurface } from '../src/gradient-descent'

describe('Gradient Descent', () => {
  describe('Quadratic Function', () => {
    it('should converge on f(x,y) = x² + y²', async () => {
      const engine = new GradientDescentEngine({
        learningRate: 0.1,
        epochs: 100,
        functionType: 'quadratic',
        startX: -2,
        startY: 2,
      })

      const frames = await engine.run()
      const state = engine.getState()

      // Should converge towards (0, 0)
      expect(Math.abs(state.position[0])).toBeLessThan(1)
      expect(Math.abs(state.position[1])).toBeLessThan(1)

      // Loss should decrease
      expect(state.lossHistory[state.lossHistory.length - 1])
        .toBeLessThan(state.lossHistory[0])
    })

    it('should respect learning rate', async () => {
      const engineFast = new GradientDescentEngine({
        learningRate: 0.2,
        epochs: 50,
        functionType: 'quadratic',
        startX: -2,
        startY: 2,
      })

      const engineSlow = new GradientDescentEngine({
        learningRate: 0.01,
        epochs: 50,
        functionType: 'quadratic',
        startX: -2,
        startY: 2,
      })

      const framesFast = await engineFast.run()
      const framesSlow = await engineSlow.run()

      const stateFast = engineFast.getState()
      const stateSlow = engineSlow.getState()

      // Faster learning should have lower final loss (in this simple case)
      expect(stateFast.lossHistory[stateFast.lossHistory.length - 1])
        .toBeLessThanOrEqual(stateSlow.lossHistory[stateSlow.lossHistory.length - 1])
    })
  })

  describe('Rosenbrock Function', () => {
    it('should make progress on Rosenbrock function', async () => {
      const engine = new GradientDescentEngine({
        learningRate: 0.001,
        epochs: 200,
        functionType: 'rosenbrock',
        startX: -1,
        startY: 1,
      })

      const frames = await engine.run()
      const state = engine.getState()

      // Loss should decrease (even if not fully converged)
      expect(state.lossHistory[state.lossHistory.length - 1])
        .toBeLessThan(state.lossHistory[0])
    })
  })

  describe('Animation Frames', () => {
    it('should generate correct number of frames', async () => {
      const epochs = 50
      const engine = new GradientDescentEngine({
        learningRate: 0.1,
        epochs,
        functionType: 'quadratic',
      })

      const frames = await engine.run()

      expect(frames.length).toBe(epochs)
      expect(frames[0].frameNumber).toBe(0)
      expect(frames[frames.length - 1].frameNumber).toBe(epochs - 1)
    })

    it('should include metrics in each frame', async () => {
      const engine = new GradientDescentEngine({
        learningRate: 0.1,
        epochs: 20,
        functionType: 'quadratic',
      })

      const frames = await engine.run()

      frames.forEach((frame) => {
        expect(frame.metrics).toBeDefined()
        expect(frame.metrics?.loss).toBeDefined()
        expect(typeof frame.metrics?.loss).toBe('number')
      })
    })
  })

  describe('Reset', () => {
    it('should reset state', async () => {
      const engine = new GradientDescentEngine({
        learningRate: 0.1,
        epochs: 50,
        functionType: 'quadratic',
      })

      await engine.run()
      engine.reset()
      const state = engine.getState()

      expect(state.position).toEqual([-2, 2])
      expect(state.lossHistory).toEqual([])
      expect(state.path).toEqual([])
    })
  })
})

describe('Loss Surface Generation', () => {
  it('should generate surface data for quadratic function', () => {
    const surface = generateLossSurface('quadratic', 3, 20)

    expect(surface.length).toBeGreaterThan(0)
    expect(surface[0]).toHaveProperty('x')
    expect(surface[0]).toHaveProperty('y')
    expect(surface[0]).toHaveProperty('z')
  })

  it('should generate surface data for Rosenbrock function', () => {
    const surface = generateLossSurface('rosenbrock', 2, 20)

    expect(surface.length).toBeGreaterThan(0)
    // Minimum of Rosenbrock is at (1, 1) with value 0
    const minPoint = surface.reduce((min, p) => (p.z < min.z ? p : min), surface[0])
    expect(minPoint.z).toBeGreaterThanOrEqual(0)
  })

  it('should generate surface data for Beale function', () => {
    const surface = generateLossSurface('beale', 4.5, 20)

    expect(surface.length).toBeGreaterThan(0)
    // Minimum of Beale is at (3, 0.5) with value 0
    const minPoint = surface.reduce((min, p) => (p.z < min.z ? p : min), surface[0])
    expect(minPoint.z).toBeGreaterThanOrEqual(0)
  })
})
