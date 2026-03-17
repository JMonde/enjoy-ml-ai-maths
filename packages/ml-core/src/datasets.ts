import type { Dataset, SyntheticDatasetType } from './types'
import { generateRegressionData } from './linear-regression'
import { generateClassificationData } from './neural-network'
import { generateClusteringData } from './k-means'

/**
 * Dataset generation utilities
 */

/**
 * Generate synthetic datasets
 */
export function generateSyntheticDataset(
  type: SyntheticDatasetType,
  options?: {
    numPoints?: number
    noise?: number
    numClusters?: number
  }
): Dataset {
  const numPoints = options?.numPoints || 100
  const noise = options?.noise || 0.1
  const numClusters = options?.numClusters || 3

  switch (type) {
    case 'regression-line': {
      const { x, y } = generateRegressionData({
        numPoints,
        noise,
        slope: 2,
        intercept: 1,
      })
      return {
        id: `synthetic-${type}-${Date.now()}`,
        name: 'Regression Line',
        type: 'synthetic',
        features: x.map((val) => [val]),
        labels: y,
        description: 'Linear data with configurable noise',
      }
    }

    case 'classification-blobs': {
      const { x, y } = generateClassificationData('blobs', numPoints)
      return {
        id: `synthetic-${type}-${Date.now()}`,
        name: 'Classification Blobs',
        type: 'synthetic',
        features: x,
        labels: y,
        description: 'Two Gaussian blobs for binary classification',
      }
    }

    case 'moons': {
      const { x, y } = generateClassificationData('moons', numPoints)
      return {
        id: `synthetic-${type}-${Date.now()}`,
        name: 'Two Moons',
        type: 'synthetic',
        features: x,
        labels: y,
        description: 'Two interleaved half circles',
      }
    }

    case 'circles': {
      const { x, y } = generateClassificationData('circles', numPoints)
      return {
        id: `synthetic-${type}-${Date.now()}`,
        name: 'Concentric Circles',
        type: 'synthetic',
        features: x,
        labels: y,
        description: 'Concentric circles for classification',
      }
    }

    case 'gaussian': {
      // Multi-class Gaussian
      const features: number[][] = []
      const labels: number[] = []
      const classes = Math.min(numClusters, 5)
      const pointsPerClass = Math.floor(numPoints / classes)

      const centers = [
        { x: -3, y: -3 },
        { x: 3, y: 3 },
        { x: -3, y: 3 },
        { x: 3, y: -3 },
        { x: 0, y: 0 },
      ]

      for (let c = 0; c < classes; c++) {
        for (let i = 0; i < pointsPerClass; i++) {
          const angle = Math.random() * Math.PI * 2
          const radius = Math.random() * 1.2
          features.push([
            centers[c].x + Math.cos(angle) * radius + Math.random() * noise,
            centers[c].y + Math.sin(angle) * radius + Math.random() * noise,
          ])
          labels.push(c)
        }
      }

      return {
        id: `synthetic-${type}-${Date.now()}`,
        name: 'Multi-class Gaussian',
        type: 'synthetic',
        features,
        labels,
        description: `${classes}-class Gaussian distribution`,
      }
    }

    default:
      throw new Error(`Unknown dataset type: ${type}`)
  }
}

/**
 * Generate clustering dataset
 */
export function generateClusteringDataset(
  numClusters: number = 3,
  pointsPerCluster: number = 30
): Dataset {
  const data = generateClusteringData(numClusters, pointsPerCluster)
  return {
    id: `clustering-${numClusters}-${Date.now()}`,
    name: `Clustering (${numClusters} clusters)`,
    type: 'synthetic',
    features: data,
    description: `${numClusters} clusters with ${pointsPerCluster} points each`,
  }
}

/**
 * Classic datasets (would be loaded from JSON in production)
 * For now, we generate them synthetically
 */
export const classicDatasets: Record<string, Dataset> = {
  iris: {
    id: 'iris',
    name: 'Iris Dataset',
    type: 'classic',
    features: [], // Would be loaded from JSON
    labels: [],
    description: 'Classic iris flower dataset (3 classes, 4 features)',
  },
  'mnist-lite': {
    id: 'mnist-lite',
    name: 'MNIST Lite',
    type: 'classic',
    features: [], // Would be loaded from JSON
    labels: [],
    description: 'Simplified MNIST digit dataset (100 samples per digit)',
  },
}

/**
 * Load a dataset by ID
 */
export async function loadDataset(id: string): Promise<Dataset | null> {
  // Check classic datasets
  if (classicDatasets[id]) {
    // In production, would load from JSON
    return classicDatasets[id]
  }

  // Synthetic datasets are generated on-demand
  return null
}

/**
 * Get available datasets
 */
export function getAvailableDatasets(): { id: string; name: string; type: string }[] {
  return [
    { id: 'regression-line', name: 'Regression Line', type: 'synthetic' },
    { id: 'classification-blobs', name: 'Classification Blobs', type: 'synthetic' },
    { id: 'moons', name: 'Two Moons', type: 'synthetic' },
    { id: 'circles', name: 'Concentric Circles', type: 'synthetic' },
    { id: 'gaussian', name: 'Multi-class Gaussian', type: 'synthetic' },
    { id: 'iris', name: 'Iris', type: 'classic' },
    { id: 'mnist-lite', name: 'MNIST Lite', type: 'classic' },
  ]
}
