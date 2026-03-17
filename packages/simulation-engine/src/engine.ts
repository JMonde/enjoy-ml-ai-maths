import type { MLConcept, SimulationParams, SimulationOutput, ConceptId } from '@enjoy-ml/ml-core'
import { GradientDescentEngine, generateLossSurface } from '@enjoy-ml/ml-core'
import { LinearRegressionEngine, generateRegressionData } from '@enjoy-ml/ml-core'
import { NeuralNetworkEngine, generateClassificationData } from '@enjoy-ml/ml-core'
import { KMeansEngine, generateClusteringData } from '@enjoy-ml/ml-core'

/**
 * Simulation Engine
 * Orchestrates ML simulations for all concepts
 */
export class SimulationEngine {
  private conceptId: ConceptId | null = null

  /**
   * Set current concept
   */
  setConcept(conceptId: ConceptId): void {
    this.conceptId = conceptId
  }

  /**
   * Run simulation for current concept
   */
  async run(params: SimulationParams): Promise<SimulationOutput> {
    if (!this.conceptId) {
      throw new Error('No concept selected')
    }

    switch (this.conceptId) {
      case 'gradient-descent':
        return this.runGradientDescent(params)
      case 'linear-regression':
        return this.runLinearRegression(params)
      case 'neural-network':
        return this.runNeuralNetwork(params)
      case 'k-means':
        return this.runKMeans(params)
      default:
        throw new Error(`Unknown concept: ${this.conceptId}`)
    }
  }

  /**
   * Run Gradient Descent simulation
   */
  private async runGradientDescent(params: SimulationParams): Promise<SimulationOutput> {
    const engine = new GradientDescentEngine({
      learningRate: params.learningRate || 0.1,
      epochs: params.epochs || 100,
      functionType: params.functionType || 'quadratic',
      startX: params.startX || -2,
      startY: params.startY || 2,
    })

    const frames = await engine.run()
    const state = engine.getState()

    return {
      data: frames,
      metrics: {
        finalLoss: state.lossHistory[state.lossHistory.length - 1] || 0,
        iterations: state.lossHistory.length,
      },
      frames,
      state,
    }
  }

  /**
   * Run Linear Regression simulation
   */
  private async runLinearRegression(params: SimulationParams): Promise<SimulationOutput> {
    const engine = new LinearRegressionEngine()
    const { x, y } = generateRegressionData({
      numPoints: params.numPoints || 50,
      noise: params.noise || 0.1,
    })

    const { result, frames } = await engine.trainWithFrames(
      { x, y },
      {
        learningRate: params.learningRate || 0.01,
        epochs: params.epochs || 100,
      }
    )

    return {
      data: { x, y },
      metrics: result.metrics,
      frames,
      state: engine.getState(),
    }
  }

  /**
   * Run Neural Network simulation
   */
  private async runNeuralNetwork(params: SimulationParams): Promise<SimulationOutput> {
    const engine = new NeuralNetworkEngine(2, params.hiddenUnits || 8, 1)
    const dataType = params.dataType || 'blobs'
    const { x, y } = generateClassificationData(dataType, params.numPoints || 100)

    const { result, frames } = await engine.trainWithFrames(
      { x, y },
      {
        learningRate: params.learningRate || 0.01,
        epochs: params.epochs || 100,
      }
    )

    return {
      data: { x, y },
      metrics: result.metrics,
      frames,
      state: engine.getModelInfo(),
    }
  }

  /**
   * Run K-Means simulation
   */
  private async runKMeans(params: SimulationParams): Promise<SimulationOutput> {
    const engine = new KMeansEngine(params.k || 3)
    const data = generateClusteringData(params.numClusters || 3, params.pointsPerCluster || 30)

    const result = engine.runWithFrames(data, params.maxIterations || 20)

    return {
      data,
      metrics: {
        inertia: engine.getState().convergenceHistory.pop() || 0,
        iterations: result.iterations,
      },
      frames: result.frames,
      state: engine.getState(),
    }
  }

  /**
   * Reset simulation
   */
  reset(): void {
    this.conceptId = null
  }
}

/**
 * Create simulation engine instance
 */
export function createSimulationEngine(): SimulationEngine {
  return new SimulationEngine()
}
