import { describe, it, expect } from 'vitest'
import { LinearRegressionEngine, generateRegressionData } from '../src/linear-regression'

describe('Linear Regression', () => {
  describe('Perfect Line Fit', () => {
    it('should fit a perfect line with no noise', async () => {
      const engine = new LinearRegressionEngine()

      // Generate perfect linear data: y = 2x + 1
      const x: number[] = []
      const y: number[] = []
      for (let i = 0; i < 50; i++) {
        const xVal = (i - 25) * 0.2
        x.push(xVal)
        y.push(2 * xVal + 1)
      }

      const result = await engine.train(
        { x, y },
        { learningRate: 0.01, epochs: 200 }
      )

      // R² should be very close to 1 for perfect line
      expect(result.metrics.r2).toBeGreaterThan(0.99)

      // Weights should be close to 2
      expect(Math.abs(result.weights[0][0] - 2)).toBeLessThan(0.1)

      engine.reset()
    })

    it('should handle noisy data', async () => {
      const engine = new LinearRegressionEngine()
      const { x, y } = generateRegressionData({
        numPoints: 100,
        noise: 0.2,
        slope: 2,
        intercept: 1,
      })

      const result = await engine.train(
        { x, y },
        { learningRate: 0.01, epochs: 200 }
      )

      // Should still have reasonable fit
      expect(result.metrics.r2).toBeGreaterThan(0.8)
      expect(result.metrics.mse).toBeLessThan(1)

      engine.reset()
    })
  })

  describe('Edge Cases', () => {
    it('should handle small datasets', async () => {
      const engine = new LinearRegressionEngine()
      const x = [1, 2, 3, 4, 5]
      const y = [2.1, 3.9, 6.2, 7.8, 10.1]

      const result = await engine.train(
        { x, y },
        { learningRate: 0.01, epochs: 100 }
      )

      expect(result.metrics.r2).toBeGreaterThan(0.9)
      engine.reset()
    })

    it('should handle large datasets', async () => {
      const engine = new LinearRegressionEngine()
      const { x, y } = generateRegressionData({
        numPoints: 1000,
        noise: 0.1,
      })

      const result = await engine.train(
        { x, y },
        { learningRate: 0.01, epochs: 100 }
      )

      expect(result.lossHistory.length).toBe(100)
      expect(result.metrics.r2).toBeGreaterThan(0.9)

      engine.reset()
    })
  })

  describe('Training with Frames', () => {
    it('should generate animation frames', async () => {
      const engine = new LinearRegressionEngine()
      const { x, y } = generateRegressionData({ numPoints: 50, noise: 0.1 })

      const { result, frames } = await engine.trainWithFrames(
        { x, y },
        { learningRate: 0.01, epochs: 100 }
      )

      expect(frames.length).toBeGreaterThan(0)
      expect(frames.length).toBeLessThanOrEqual(51) // Max 50 frames + final frame

      frames.forEach((frame) => {
        expect(frame.frameNumber).toBeDefined()
        expect(frame.state).toBeDefined()
        expect(frame.state.line).toBeDefined()
        expect(frame.state.line.slope).toBeDefined()
        expect(frame.state.line.intercept).toBeDefined()
      })

      // Verify result is valid
      expect(result.metrics.r2).toBeGreaterThan(0)

      engine.reset()
    })

    it('should show decreasing loss in frames', async () => {
      const engine = new LinearRegressionEngine()
      const { x, y } = generateRegressionData({ numPoints: 50, noise: 0.1 })

      const { frames } = await engine.trainWithFrames(
        { x, y },
        { learningRate: 0.01, epochs: 100 }
      )

      if (frames.length > 1) {
        expect(frames[frames.length - 1].metrics!.loss)
          .toBeLessThanOrEqual(frames[0].metrics!.loss)
      }

      engine.reset()
    })
  })

  describe('Predictions', () => {
    it('should make predictions after training', async () => {
      const engine = new LinearRegressionEngine()
      const x = [1, 2, 3, 4, 5]
      const y = [2, 4, 6, 8, 10]

      await engine.train({ x, y }, { learningRate: 0.01, epochs: 200 })

      const predictions = await engine.predict([[2.5], [3.5]])

      expect(predictions.length).toBe(2)
      expect(Math.abs(predictions[0][0] - 5)).toBeLessThan(0.5)
      expect(Math.abs(predictions[1][0] - 7)).toBeLessThan(0.5)

      engine.reset()
    })

    it('should throw error when predicting before training', async () => {
      const engine = new LinearRegressionEngine()

      await expect(engine.predict([[1]])).rejects.toThrow('Model not trained')
    })
  })

  describe('Data Generation', () => {
    it('should generate regression data with correct shape', () => {
      const { x, y } = generateRegressionData({
        numPoints: 100,
        noise: 0.1,
        slope: 3,
        intercept: 2,
      })

      expect(x.length).toBe(100)
      expect(y.length).toBe(100)
      expect(x.every((val) => typeof val === 'number')).toBe(true)
      expect(y.every((val) => typeof val === 'number')).toBe(true)
    })

    it('should generate data with configurable noise', () => {
      const lowNoise = generateRegressionData({ numPoints: 100, noise: 0.01 })
      const highNoise = generateRegressionData({ numPoints: 100, noise: 0.5 })

      // Both should have valid data
      expect(lowNoise.x.length).toBe(100)
      expect(highNoise.x.length).toBe(100)
    })
  })
})
