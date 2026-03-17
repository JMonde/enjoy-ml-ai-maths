import * as tf from '@tensorflow/tfjs'
import type { TrainingParams, TrainingResult, AnimationFrame } from './types'

/**
 * Linear Regression Engine using TensorFlow.js
 */
export class LinearRegressionEngine {
  private weights: tf.Tensor1D | null = null
  private bias: tf.Tensor1D | null = null
  private lossHistory: number[] = []
  private predictions: number[] = []

  /**
   * Train linear regression model
   */
  async train(
    data: { x: number[]; y: number[] },
    params: TrainingParams
  ): Promise<TrainingResult> {
    const { x, y } = data
    const { learningRate, epochs } = params

    // Convert to tensors
    const xTensor = tf.tensor1d(x)
    const yTensor = tf.tensor1d(y)

    // Initialize weights
    this.weights = tf.variable(tf.randomNormal([1]))
    this.bias = tf.variable(tf.randomNormal([1]))

    const optimizer = tf.train.sgd(learningRate)

    this.lossHistory = []

    for (let epoch = 0; epoch < epochs; epoch++) {
      const lossValue = optimizer.minimize(() => {
        const pred = this.predictInternal(xTensor)
        return tf.losses.meanSquaredError(yTensor, pred)
      }, true)

      if (lossValue) {
        this.lossHistory.push(lossValue.dataSync()[0])
        lossValue.dispose()
      }
    }

    // Get final predictions
    const predTensor = this.predictInternal(xTensor)
    this.predictions = await predTensor.array()

    // Calculate metrics
    const mse = tf.losses.meanSquaredError(yTensor, predTensor).dataSync()[0]
    const ssTot = y
      .map((val, _i) => Math.pow(val - this.mean(y), 2))
      .reduce((a, b) => a + b, 0)
    const ssRes = y
      .map((val, i) => Math.pow(val - this.predictions[i], 2))
      .reduce((a, b) => a + b, 0)
    const r2 = 1 - ssRes / ssTot

    // Cleanup
    xTensor.dispose()
    yTensor.dispose()
    predTensor.dispose()

    const weightsData = this.weights.dataSync()
    const biasData = this.bias.dataSync()

    return {
      weights: [[weightsData[0]]],
      bias: [biasData[0]],
      lossHistory: this.lossHistory,
      predictions: [this.predictions],
      metrics: {
        mse,
        r2,
      },
    }
  }

  private predictInternal(x: tf.Tensor1D): tf.Tensor1D {
    return x.mul(this.weights!).add(this.bias!) as tf.Tensor1D
  }

  private mean(arr: number[]): number {
    return arr.reduce((a, b) => a + b, 0) / arr.length
  }

  /**
   * Predict for new inputs
   */
  async predict(input: number[][]): Promise<number[][]> {
    if (!this.weights || !this.bias) {
      throw new Error('Model not trained yet')
    }

    const inputTensor = tf.tensor2d(input, [input.length, 1])
    const weightsTensor = this.weights.reshape([1, 1])
    const biasTensor = this.bias.reshape([1])

    const output = inputTensor.matMul(weightsTensor).add(biasTensor)
    const result = await output.array()

    inputTensor.dispose()
    weightsTensor.dispose()
    biasTensor.dispose()

    return result as number[][]
  }

  /**
   * Reset the model
   */
  reset() {
    if (this.weights) {
      this.weights.dispose()
      this.weights = null
    }
    if (this.bias) {
      this.bias.dispose()
      this.bias = null
    }
    this.lossHistory = []
    this.predictions = []
  }

  /**
   * Generate animation frames for training visualization
   */
  async trainWithFrames(
    data: { x: number[]; y: number[] },
    params: TrainingParams
  ): Promise<{ result: TrainingResult; frames: AnimationFrame[] }> {
    const { x, y } = data
    const { learningRate, epochs } = params
    const frames: AnimationFrame[] = []

    const xTensor = tf.tensor1d(x)
    const yTensor = tf.tensor1d(y)

    this.weights = tf.variable(tf.randomNormal([1]))
    this.bias = tf.variable(tf.randomNormal([1]))

    const optimizer = tf.train.sgd(learningRate)
    this.lossHistory = []

    const frameInterval = Math.max(1, Math.floor(epochs / 50)) // Max 50 frames

    for (let epoch = 0; epoch < epochs; epoch++) {
      const lossValue = optimizer.minimize(() => {
        const pred = this.predictInternal(xTensor)
        return tf.losses.meanSquaredError(yTensor, pred)
      }, true)

      if (lossValue) {
        const lossNum = lossValue.dataSync()[0]
        this.lossHistory.push(lossNum)
        lossValue.dispose()
      }

      // Record frame at intervals
      if (epoch % frameInterval === 0 || epoch === epochs - 1) {
        const currentWeights = this.weights.dataSync()[0]
        const currentBias = this.bias.dataSync()[0]

        frames.push({
          frameNumber: epoch,
          timestamp: epoch * 50,
          state: {
            weights: currentWeights,
            bias: currentBias,
            line: {
              slope: currentWeights,
              intercept: currentBias,
            },
          },
          metrics: {
            loss: this.lossHistory[this.lossHistory.length - 1],
          },
        })
      }
    }

    const predTensor = this.predictInternal(xTensor)
    this.predictions = await predTensor.array()

    const mse = tf.losses.meanSquaredError(yTensor, predTensor).dataSync()[0]
    const ssTot = y
      .map((val, _i) => Math.pow(val - this.mean(y), 2))
      .reduce((a, b) => a + b, 0)
    const ssRes = y
      .map((val, i) => Math.pow(val - this.predictions[i], 2))
      .reduce((a, b) => a + b, 0)
    const r2 = 1 - ssRes / ssTot

    xTensor.dispose()
    yTensor.dispose()
    predTensor.dispose()

    const weightsData = this.weights.dataSync()
    const biasData = this.bias.dataSync()

    const result: TrainingResult = {
      weights: [[weightsData[0]]],
      bias: [biasData[0]],
      lossHistory: this.lossHistory,
      predictions: [this.predictions],
      metrics: {
        mse,
        r2,
      },
    }

    return { result, frames }
  }
}

/**
 * Generate synthetic regression data
 */
export function generateRegressionData(options?: {
  numPoints?: number
  noise?: number
  slope?: number
  intercept?: number
}): { x: number[]; y: number[] } {
  const numPoints = options?.numPoints || 50
  const noise = options?.noise || 0.1
  const slope = options?.slope || 2
  const intercept = options?.intercept || 1

  const x: number[] = []
  const y: number[] = []

  for (let i = 0; i < numPoints; i++) {
    const xVal = (Math.random() - 0.5) * 10
    const yVal = slope * xVal + intercept + (Math.random() - 0.5) * noise * 10
    x.push(xVal)
    y.push(yVal)
  }

  return { x, y }
}
