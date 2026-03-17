import * as tf from '@tensorflow/tfjs'
import type { TrainingParams, TrainingResult, AnimationFrame } from './types'

/**
 * Neural Network Engine (Single Hidden Layer)
 */
export class NeuralNetworkEngine {
  private model: tf.LayersModel | null = null
  private inputSize: number
  private hiddenSize: number
  private outputSize: number
  private lossHistory: number[] = []

  constructor(inputSize: number = 2, hiddenSize: number = 8, outputSize: number = 1) {
    this.inputSize = inputSize
    this.hiddenSize = hiddenSize
    this.outputSize = outputSize
  }

  /**
   * Build the neural network model
   */
  private buildModel(): tf.LayersModel {
    const model = tf.sequential()

    // Hidden layer with ReLU activation
    model.add(
      tf.layers.dense({
        inputShape: [this.inputSize],
        units: this.hiddenSize,
        activation: 'relu',
      })
    )

    // Output layer
    model.add(
      tf.layers.dense({
        units: this.outputSize,
        activation: 'sigmoid',
      })
    )

    model.compile({
      optimizer: tf.train.adam(0.01),
      loss: 'binaryCrossentropy',
      metrics: ['accuracy'],
    })

    return model
  }

  /**
   * Train the neural network
   */
  async train(
    data: { x: number[][]; y: number[] },
    params: TrainingParams
  ): Promise<TrainingResult> {
    const { x, y } = data
    const { epochs } = params

    this.model = this.buildModel()
    this.lossHistory = []

    const xTensor = tf.tensor2d(x, [x.length, this.inputSize])
    const yTensor = tf.tensor2d(y, [y.length, 1])

    await this.model.fit(xTensor, yTensor, {
      epochs,
      callbacks: {
        onEpochEnd: (_epoch, logs) => {
          if (logs && logs.loss !== undefined) {
            this.lossHistory.push(logs.loss)
          }
        },
      },
    })

    const predictions = await this.model.predict(xTensor) as tf.Tensor
    const predArray = await predictions.array() as number[][]

    // Calculate accuracy
    const predBinary = predArray.map((p) => (p[0] > 0.5 ? 1 : 0))
    const correct = predBinary.filter((p, i) => p === y[i]).length
    const accuracy = correct / y.length

    xTensor.dispose()
    yTensor.dispose()
    predictions.dispose()

    // Extract weights for visualization
    const weights = this.model.getWeights()
    const weightsData = await weights[0].array()

    return {
      weights: weightsData as number[][],
      bias: [0],
      lossHistory: this.lossHistory,
      predictions: predArray as number[][],
      metrics: {
        accuracy,
      },
    }
  }

  /**
   * Predict for new inputs
   */
  async predict(input: number[][]): Promise<number[][]> {
    if (!this.model) {
      throw new Error('Model not trained yet')
    }

    const inputTensor = tf.tensor2d(input, [input.length, this.inputSize])
    const output = this.model.predict(inputTensor) as tf.Tensor
    const result = await output.array() as number[][]

    inputTensor.dispose()
    output.dispose()

    return result
  }

  /**
   * Reset the model
   */
  reset() {
    if (this.model) {
      this.model.dispose()
      this.model = null
    }
    this.lossHistory = []
  }

  /**
   * Get model info for visualization
   */
  getModelInfo() {
    return {
      inputSize: this.inputSize,
      hiddenSize: this.hiddenSize,
      outputSize: this.outputSize,
      weights: this.model ? this.model.getWeights() : null,
    }
  }

  /**
   * Train with animation frames
   */
  async trainWithFrames(
    data: { x: number[][]; y: number[] },
    params: TrainingParams
  ): Promise<{ result: TrainingResult; frames: AnimationFrame[] }> {
    const { x, y } = data
    const { epochs } = params
    const frames: AnimationFrame[] = []

    this.model = this.buildModel()
    this.lossHistory = []

    const xTensor = tf.tensor2d(x, [x.length, this.inputSize])
    const yTensor = tf.tensor2d(y, [y.length, 1])

    const frameInterval = Math.max(1, Math.floor(epochs / 30))

    await this.model.fit(xTensor, yTensor, {
      epochs,
      callbacks: {
        onEpochEnd: (_epoch, logs) => {
          if (logs && logs.loss !== undefined) {
            this.lossHistory.push(logs.loss)

            if (_epoch % frameInterval === 0 || _epoch === epochs - 1) {
              const weights = this.model!.getWeights()
              frames.push({
                frameNumber: _epoch,
                timestamp: _epoch * 50,
                state: {
                  epoch: _epoch,
                  weights: weights.map((w) => w.shape),
                },
                metrics: {
                  loss: logs.loss!,
                  accuracy: logs.acc || 0,
                },
              })
            }
          }
        },
      },
    })

    const predictions = await this.model.predict(xTensor) as tf.Tensor
    const predArray = await predictions.array() as number[][]

    const predBinary = predArray.map((p) => (p[0] > 0.5 ? 1 : 0))
    const correct = predBinary.filter((p, i) => p === y[i]).length
    const accuracy = correct / y.length

    xTensor.dispose()
    yTensor.dispose()
    predictions.dispose()

    const weights = this.model.getWeights()
    const weightsData = await weights[0].array()

    const result: TrainingResult = {
      weights: weightsData as number[][],
      bias: [0],
      lossHistory: this.lossHistory,
      predictions: predArray as number[][],
      metrics: {
        accuracy,
      },
    }

    return { result, frames }
  }
}

/**
 * Generate classification datasets
 */
export function generateClassificationData(type: 'blobs' | 'moons' | 'circles', numPoints: number = 100) {
  const x: number[][] = []
  const y: number[] = []

  switch (type) {
    case 'blobs': {
      // Two Gaussian blobs
      const centers = [
        { x: -2, y: -2 },
        { x: 2, y: 2 },
      ]
      const pointsPerClass = numPoints / 2

      for (let c = 0; c < 2; c++) {
        for (let i = 0; i < pointsPerClass; i++) {
          const angle = Math.random() * Math.PI * 2
          const radius = Math.random() * 1.5
          x.push([centers[c].x + Math.cos(angle) * radius, centers[c].y + Math.sin(angle) * radius])
          y.push(c)
        }
      }
      break
    }

    case 'moons': {
      // Two moons
      const pointsPerClass = numPoints / 2
      for (let i = 0; i < pointsPerClass; i++) {
        const angle = (Math.PI * i) / pointsPerClass
        x.push([Math.cos(angle) + Math.random() * 0.2, Math.sin(angle) + Math.random() * 0.2])
        y.push(0)
      }
      for (let i = 0; i < pointsPerClass; i++) {
        const angle = (Math.PI * i) / pointsPerClass
        x.push([1 - Math.cos(angle) + 1 + Math.random() * 0.2, -Math.sin(angle) + 0.5 + Math.random() * 0.2])
        y.push(1)
      }
      break
    }

    case 'circles': {
      // Concentric circles
      const pointsPerClass = numPoints / 2
      for (let i = 0; i < pointsPerClass; i++) {
        const angle = Math.random() * Math.PI * 2
        const radius = 1 + Math.random() * 0.3
        x.push([Math.cos(angle) * radius, Math.sin(angle) * radius])
        y.push(0)
      }
      for (let i = 0; i < pointsPerClass; i++) {
        const angle = Math.random() * Math.PI * 2
        const radius = 2.5 + Math.random() * 0.3
        x.push([Math.cos(angle) * radius, Math.sin(angle) * radius])
        y.push(1)
      }
      break
    }
  }

  return { x, y }
}
