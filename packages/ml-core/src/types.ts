/**
 * Core types for ML Concepts
 */

export type ConceptId =
  | 'gradient-descent'
  | 'linear-regression'
  | 'neural-network'
  | 'k-means'

export type ParameterType = 'slider' | 'select' | 'number' | 'boolean'

export interface Parameter {
  name: string
  type: ParameterType
  min?: number
  max?: number
  step?: number
  defaultValue: any
  options?: { label: string; value: any }[]
  label?: string
  description?: string
}

export interface SimulationParams {
  [key: string]: any
}

export interface AnimationFrame {
  frameNumber: number
  timestamp: number
  state: any
  metrics?: Record<string, number>
}

export interface SimulationOutput {
  data: any[]
  metrics: Record<string, number>
  frames?: AnimationFrame[]
  state: any
}

export interface VisualizationConfig {
  type: '2d-scatter' | '3d-surface' | 'line-chart' | 'network-graph' | '3d-scatter'
  width: number
  height: number
  colors: string[]
  showAxes: boolean
  showGrid: boolean
  animate: boolean
}

export interface MLConcept {
  id: ConceptId
  title: string
  description: string
  parameters: Parameter[]
  simulation: (params: SimulationParams) => Promise<SimulationOutput>
  visualization: VisualizationConfig
  content?: string
}

/**
 * Dataset types
 */
export interface Dataset {
  id: string
  name: string
  type: 'synthetic' | 'classic'
  features: number[][]
  labels?: number[]
  description: string
}

export type SyntheticDatasetType =
  | 'regression-line'
  | 'classification-blobs'
  | 'moons'
  | 'circles'
  | 'gaussian'

/**
 * ML Engine types
 */
export interface TrainingParams {
  learningRate: number
  epochs: number
  batchSize?: number
  regularization?: number
}

export interface TrainingResult {
  weights: number[][]
  bias: number[]
  lossHistory: number[]
  predictions: number[][]
  metrics: {
    accuracy?: number
    mse?: number
    r2?: number
  }
}

export interface MLEngine {
  train(params: TrainingParams): Promise<TrainingResult>
  predict(input: number[][]): Promise<number[][]>
  reset(): void
}

/**
 * Concept Registry
 */
export interface ConceptRegistry {
  get(conceptId: ConceptId): MLConcept
  list(): MLConcept[]
}
