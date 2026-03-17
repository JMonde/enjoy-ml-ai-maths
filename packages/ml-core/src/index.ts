/**
 * ML Core - Machine Learning Algorithms for In-Browser Execution
 */

// Types
export type {
  ConceptId,
  Parameter,
  ParameterType,
  SimulationParams,
  AnimationFrame,
  SimulationOutput,
  VisualizationConfig,
  MLConcept,
  Dataset,
  SyntheticDatasetType,
  TrainingParams,
  TrainingResult,
  MLEngine,
  ConceptRegistry,
} from './types'

// Algorithms
export { GradientDescentEngine, generateLossSurface } from './gradient-descent'
export { LinearRegressionEngine, generateRegressionData } from './linear-regression'
export { NeuralNetworkEngine, generateClassificationData } from './neural-network'
export { KMeansEngine, generateClusteringData } from './k-means'

// Datasets
export {
  generateSyntheticDataset,
  generateClusteringDataset,
  classicDatasets,
  loadDataset,
  getAvailableDatasets,
} from './datasets'
