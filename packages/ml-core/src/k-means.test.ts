import { describe, it, expect } from 'vitest'
import { KMeansEngine, generateClusteringData } from '../src/k-means'

describe('K-Means Clustering', () => {
  describe('Basic Clustering', () => {
    it('should cluster well-separated data', () => {
      const engine = new KMeansEngine(3)
      const data = generateClusteringData(3, 30)

      const result = engine.run(data, 100)

      expect(result.centroids.length).toBe(3)
      expect(result.labels.length).toBe(90)
      expect(result.iterations).toBeLessThan(100) // Should converge

      engine.reset()
    })

    it('should assign all points to clusters', () => {
      const engine = new KMeansEngine(3)
      const data = generateClusteringData(3, 30)

      const result = engine.run(data, 100)

      // All points should be assigned
      expect(result.labels.every((label) => label >= 0 && label < 3)).toBe(true)
      expect(result.labels.length).toBe(data.length)

      engine.reset()
    })
  })

  describe('Convergence', () => {
    it('should converge on simple data', () => {
      const engine = new KMeansEngine(2)

      // Two well-separated clusters
      const data = [
        ...Array(20).fill(null).map(() => [Math.random() * 2 - 5, Math.random() * 2 - 5]),
        ...Array(20).fill(null).map(() => [Math.random() * 2 + 5, Math.random() * 2 + 5]),
      ] as number[][]

      const result = engine.run(data, 100)

      // Should converge before max iterations
      expect(result.iterations).toBeLessThan(50)

      // Inertia should decrease or stay the same (convergence)
      const state = engine.getState()
      expect(state.convergenceHistory[state.convergenceHistory.length - 1])
        .toBeLessThanOrEqual(state.convergenceHistory[0])

      engine.reset()
    })

    it('should handle different K values', () => {
      const data = generateClusteringData(3, 30)

      for (const k of [2, 3, 4, 5]) {
        const engine = new KMeansEngine(k)
        const result = engine.run(data, 50)

        expect(result.centroids.length).toBe(k)
        expect(result.labels.every((l) => l >= 0 && l < k)).toBe(true)

        engine.reset()
      }
    })
  })

  describe('Animation Frames', () => {
    it('should generate animation frames', () => {
      const engine = new KMeansEngine(3)
      const data = generateClusteringData(3, 30)

      const result = engine.runWithFrames(data, 20)

      expect(result.frames.length).toBeGreaterThan(0)
      expect(result.frames.length).toBeLessThanOrEqual(21)

      result.frames.forEach((frame) => {
        expect(frame.frameNumber).toBeDefined()
        expect(frame.state).toBeDefined()
        expect(frame.state.centroids).toBeDefined()
        expect(frame.state.labels).toBeDefined()
        expect(frame.metrics?.inertia).toBeDefined()
      })
    })

    it('should show decreasing inertia', () => {
      const engine = new KMeansEngine(3)
      const data = generateClusteringData(3, 30)

      const result = engine.runWithFrames(data, 20)

      if (result.frames.length > 1) {
        const firstInertia = result.frames[0].metrics!.inertia
        const lastInertia = result.frames[result.frames.length - 1].metrics!.inertia
        expect(lastInertia).toBeLessThanOrEqual(firstInertia)
      }
    })
  })

  describe('Prediction', () => {
    it('should predict cluster for new points', () => {
      const engine = new KMeansEngine(2)
      const data = [
        ...Array(20).fill(null).map(() => [-5 + Math.random(), -5 + Math.random()]),
        ...Array(20).fill(null).map(() => [5 + Math.random(), 5 + Math.random()]),
      ] as number[][]

      engine.run(data, 50)

      // Predict for new points
      const newPoints = [[-5, -5], [5, 5]]
      const predictions = engine.predict(newPoints)

      expect(predictions.length).toBe(2)
      expect(predictions.every((p) => p === 0 || p === 1)).toBe(true)

      engine.reset()
    })
  })

  describe('Edge Cases', () => {
    it('should handle K=1', () => {
      const engine = new KMeansEngine(1)
      const data = generateClusteringData(3, 10)

      const result = engine.run(data, 50)

      expect(result.centroids.length).toBe(1)
      expect(result.labels.every((l) => l === 0)).toBe(true)

      engine.reset()
    })

    it('should handle small datasets', () => {
      const engine = new KMeansEngine(2)
      const data = [[0, 0], [1, 1], [10, 10], [11, 11]]

      const result = engine.run(data, 50)

      expect(result.labels.length).toBe(4)
      expect(result.centroids.length).toBe(2)

      engine.reset()
    })

    it('should handle empty clusters gracefully', () => {
      const engine = new KMeansEngine(5)
      const data = generateClusteringData(2, 20) // Fewer true clusters than K

      const result = engine.run(data, 50)

      // Should still complete without errors
      expect(result.centroids.length).toBe(5)
      expect(result.labels.length).toBe(40)

      engine.reset()
    })
  })

  describe('Data Generation', () => {
    it('should generate clustering data with correct shape', () => {
      const data = generateClusteringData(3, 30)

      expect(data.length).toBe(90)
      expect(data[0].length).toBe(2)
      expect(data.every((point) => point.length === 2)).toBe(true)
    })

    it('should generate configurable number of clusters', () => {
      for (const numClusters of [2, 3, 4, 5]) {
        const data = generateClusteringData(numClusters, 20)
        expect(data.length).toBe(numClusters * 20)
      }
    })
  })
})
