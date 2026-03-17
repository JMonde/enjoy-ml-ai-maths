import type { AnimationFrame } from './types'

/**
 * K-Means Clustering Engine
 */
export class KMeansEngine {
  private k: number
  private centroids: number[][] = []
  private labels: number[] = []
  private iterations: number = 0
  private convergenceHistory: number[] = []

  constructor(k: number = 3) {
    this.k = k
  }

  /**
   * Initialize centroids randomly
   */
  private initializeCentroids(data: number[][]): void {
    const indices = new Set<number>()
    while (indices.size < this.k) {
      indices.add(Math.floor(Math.random() * data.length))
    }
    this.centroids = Array.from(indices).map((i) => [...data[i]])
  }

  /**
   * Assign points to nearest centroid
   */
  private assignLabels(data: number[][]): number[] {
    return data.map((point) => {
      let minDist = Infinity
      let label = 0
      for (let i = 0; i < this.centroids.length; i++) {
        const dist = this.distance(point, this.centroids[i])
        if (dist < minDist) {
          minDist = dist
          label = i
        }
      }
      return label
    })
  }

  /**
   * Update centroids based on assigned points
   */
  private updateCentroids(data: number[][]): void {
    const newCentroids = Array(this.k)
      .fill(null)
      .map(() => Array(data[0].length).fill(0))
    const counts = Array(this.k).fill(0)

    for (let i = 0; i < data.length; i++) {
      const label = this.labels[i]
      counts[label]++
      for (let j = 0; j < data[i].length; j++) {
        newCentroids[label][j] += data[i][j]
      }
    }

    for (let i = 0; i < this.k; i++) {
      if (counts[i] > 0) {
        for (let j = 0; j < data[0].length; j++) {
          newCentroids[i][j] /= counts[i]
        }
      } else {
        // Reinitialize empty cluster
        newCentroids[i] = data[Math.floor(Math.random() * data.length)]
      }
    }

    this.centroids = newCentroids
  }

  /**
   * Calculate distance between two points
   */
  private distance(a: number[], b: number[]): number {
    return Math.sqrt(a.reduce((sum, val, i) => sum + Math.pow(val - b[i], 2), 0))
  }

  /**
   * Calculate total inertia (sum of squared distances to centroids)
   */
  private calculateInertia(data: number[][]): number {
    return data.reduce((sum, point, i) => {
      return sum + Math.pow(this.distance(point, this.centroids[this.labels[i]]), 2)
    }, 0)
  }

  /**
   * Run K-Means clustering
   */
  run(data: number[][], maxIterations: number = 100): { labels: number[]; centroids: number[][]; iterations: number } {
    this.initializeCentroids(data)
    this.convergenceHistory = []

    for (let iter = 0; iter < maxIterations; iter++) {
      this.labels = this.assignLabels(data)
      const oldCentroids = this.centroids.map((c) => [...c])
      this.updateCentroids(data)
      this.iterations = iter + 1

      // Check convergence
      const inertia = this.calculateInertia(data)
      this.convergenceHistory.push(inertia)

      const centroidShift = this.centroids.reduce((sum, centroid, i) => {
        return sum + this.distance(centroid, oldCentroids[i])
      }, 0)

      if (centroidShift < 0.001) {
        break
      }
    }

    return {
      labels: this.labels,
      centroids: this.centroids,
      iterations: this.iterations,
    }
  }

  /**
   * Run K-Means with animation frames
   */
  runWithFrames(data: number[][], maxIterations: number = 20): {
    labels: number[]
    centroids: number[][]
    iterations: number
    frames: AnimationFrame[]
  } {
    const frames: AnimationFrame[] = []
    this.initializeCentroids(data)
    this.convergenceHistory = []
    this.labels = Array(data.length).fill(0)

    for (let iter = 0; iter < maxIterations; iter++) {
      // Record frame before update
      frames.push({
        frameNumber: iter,
        timestamp: iter * 100,
        state: {
          centroids: this.centroids.map((c) => [...c]),
          labels: [...this.labels],
          iteration: iter,
        },
        metrics: {
          inertia: this.calculateInertia(data),
        },
      })

      this.labels = this.assignLabels(data)
      this.updateCentroids(data)
      this.iterations = iter + 1

      const inertia = this.calculateInertia(data)
      this.convergenceHistory.push(inertia)

      // Check convergence
      const centroidShift = this.centroids.reduce((sum, centroid, i) => {
        return sum + this.distance(centroid, frames[frames.length - 1].state.centroids[i])
      }, 0)

      if (centroidShift < 0.001 && iter > 0) {
        break
      }
    }

    // Final frame
    frames.push({
      frameNumber: this.iterations,
      timestamp: this.iterations * 100,
      state: {
        centroids: this.centroids.map((c) => [...c]),
        labels: [...this.labels],
        iteration: this.iterations,
      },
      metrics: {
        inertia: this.convergenceHistory[this.convergenceHistory.length - 1],
      },
    })

    return {
      labels: this.labels,
      centroids: this.centroids,
      iterations: this.iterations,
      frames,
    }
  }

  /**
   * Predict cluster for new points
   */
  predict(points: number[][]): number[] {
    return points.map((point) => {
      let minDist = Infinity
      let label = 0
      for (let i = 0; i < this.centroids.length; i++) {
        const dist = this.distance(point, this.centroids[i])
        if (dist < minDist) {
          minDist = dist
          label = i
        }
      }
      return label
    })
  }

  /**
   * Get current state
   */
  getState() {
    return {
      centroids: this.centroids,
      labels: this.labels,
      iterations: this.iterations,
      convergenceHistory: this.convergenceHistory,
    }
  }

  /**
   * Reset the engine
   */
  reset() {
    this.centroids = []
    this.labels = []
    this.iterations = 0
    this.convergenceHistory = []
  }

  /**
   * Set K value
   */
  setK(k: number) {
    this.k = k
    this.reset()
  }
}

/**
 * Generate clustering data
 */
export function generateClusteringData(numClusters: number = 3, pointsPerCluster: number = 30): number[][] {
  const data: number[][] = []

  // Generate cluster centers
  const centers: number[][] = []
  for (let i = 0; i < numClusters; i++) {
    centers.push([
      (Math.random() - 0.5) * 8,
      (Math.random() - 0.5) * 8,
    ])
  }

  // Generate points around centers
  for (let c = 0; c < numClusters; c++) {
    for (let i = 0; i < pointsPerCluster; i++) {
      const angle = Math.random() * Math.PI * 2
      const radius = Math.random() * 1.5
      data.push([
        centers[c][0] + Math.cos(angle) * radius,
        centers[c][1] + Math.sin(angle) * radius,
      ])
    }
  }

  return data
}
