import type { AnimationFrame } from './types'

/**
 * Gradient Descent Engine
 * Visualizes optimization on various loss functions
 */
export class GradientDescentEngine {
  private learningRate: number
  private epochs: number
  private functionType: 'quadratic' | 'rosenbrock' | 'beale'
  private currentPosition: [number, number]
  private lossHistory: number[]
  private pathHistory: [number, number][]

  constructor(params: {
    learningRate: number
    epochs: number
    functionType?: 'quadratic' | 'rosenbrock' | 'beale'
    startX?: number
    startY?: number
  }) {
    this.learningRate = params.learningRate
    this.epochs = params.epochs
    this.functionType = params.functionType || 'quadratic'
    this.currentPosition = [params.startX || -2, params.startY || 2]
    this.lossHistory = []
    this.pathHistory = []
  }

  /**
   * Loss functions
   */
  private loss(x: number, y: number): number {
    switch (this.functionType) {
      case 'quadratic':
        // f(x,y) = x² + y²
        return x * x + y * y
      case 'rosenbrock':
        // f(x,y) = (a-x)² + b(y-x²)², typically a=1, b=100
        const a = 1
        const b = 100
        return Math.pow(a - x, 2) + b * Math.pow(y - x * x, 2)
      case 'beale':
        // Beale's function
        const term1 = Math.pow(1.5 - x + x * y, 2)
        const term2 = Math.pow(2.25 - x + x * y * y, 2)
        const term3 = Math.pow(2.625 - x + x * y * y * y, 2)
        return term1 + term2 + term3
      default:
        return x * x + y * y
    }
  }

  /**
   * Gradient computation
   */
  private gradient(x: number, y: number): [number, number] {
    const h = 0.0001
    const lossX = this.loss(x + h, y)
    const lossY = this.loss(x, y + h)
    const lossBase = this.loss(x, y)
    const dx = (lossX - lossBase) / h
    const dy = (lossY - lossBase) / h
    return [dx, dy]
  }

  /**
   * Run gradient descent and return animation frames
   */
  async run(): Promise<AnimationFrame[]> {
    const frames: AnimationFrame[] = []
    let [x, y] = this.currentPosition

    for (let epoch = 0; epoch < this.epochs; epoch++) {
      const lossValue = this.loss(x, y)
      this.lossHistory.push(lossValue)
      this.pathHistory.push([x, y])

      // Record frame
      frames.push({
        frameNumber: epoch,
        timestamp: epoch * 50, // 50ms per frame
        state: {
          position: [x, y],
          path: [...this.pathHistory],
        },
        metrics: {
          loss: lossValue,
        },
      })

      // Compute gradient and update
      const [dx, dy] = this.gradient(x, y)
      x -= this.learningRate * dx
      y -= this.learningRate * dy
    }

    this.currentPosition = [x, y]
    return frames
  }

  /**
   * Get current state
   */
  getState() {
    return {
      position: this.currentPosition,
      lossHistory: this.lossHistory,
      path: this.pathHistory,
      functionType: this.functionType,
    }
  }

  /**
   * Reset the engine
   */
  reset() {
    this.currentPosition = [-2, 2]
    this.lossHistory = []
    this.pathHistory = []
  }
}

/**
 * Generate loss surface data for 3D visualization
 */
export function generateLossSurface(
  functionType: 'quadratic' | 'rosenbrock' | 'beale',
  range: number = 3,
  resolution: number = 50
) {
  const data: { x: number; y: number; z: number }[] = []

  const loss = (x: number, y: number): number => {
    switch (functionType) {
      case 'quadratic':
        return x * x + y * y
      case 'rosenbrock':
        const a = 1
        const b = 100
        return Math.pow(a - x, 2) + b * Math.pow(y - x * x, 2)
      case 'beale':
        const term1 = Math.pow(1.5 - x + x * y, 2)
        const term2 = Math.pow(2.25 - x + x * y * y, 2)
        const term3 = Math.pow(2.625 - x + x * y * y * y, 2)
        return term1 + term2 + term3
    }
  }

  for (let i = 0; i <= resolution; i++) {
    for (let j = 0; j <= resolution; j++) {
      const x = -range + (2 * range * i) / resolution
      const y = -range + (2 * range * j) / resolution
      const z = loss(x, y)
      data.push({ x, y, z })
    }
  }

  return data
}
