'use client'

import * as React from 'react'
import { useState, useEffect, useCallback } from 'react'
import { useAppStore } from '../../../lib/store'
import { AnimationControls } from '../../../components/ui/animation-controls'
import { ParameterPanel } from '../../../components/ui/parameter-panel'
import { MetricsPanel } from '../../../components/ui/metrics-panel'
import { ClusterPlot } from '../../../components/viz/cluster-plot'
import { Button } from '../../../components/ui/button'
import { Card, CardContent } from '../../../components/ui/card'
import { KMeansEngine, generateClusteringData } from '@enjoy-ml/ml-core'
import { AnimationEngine } from '@enjoy-ml/animation-engine'
import { RotateCcw, RefreshCw, Loader2 } from 'lucide-react'

export default function KMeansPage() {
  const { parameters, updateParameter } = useAppStore()

  const [_engine, setEngine] = useState<KMeansEngine | null>(null)
  const [animationEngine, setAnimationEngine] = useState<AnimationEngine | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentFrame, setCurrentFrame] = useState(0)
  const [frames, setFrames] = useState<any[]>([])
  const [metrics, setMetrics] = useState<Record<string, number>>({})
  const [data, setData] = useState<{ x: number; y: number; cluster?: number }[]>([])
  const [centroids, setCentroids] = useState<{ x: number; y: number }[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const k = parameters.k ?? 3
  const numClusters = parameters.numClusters ?? 3
  const pointsPerCluster = parameters.pointsPerCluster ?? 30

  // Initialize animation engine
  useEffect(() => {
    const animEngine = new AnimationEngine({ fps: 10 })
    animEngine.on({
      onFrame: (frameIndex, state) => {
        setCurrentFrame(frameIndex)
        if (state?.centroids) {
          setCentroids(state.centroids.map((c: number[]) => ({ x: c[0], y: c[1] })))
        }
        if (state?.labels) {
          setData((prev) =>
            prev.map((point, i) => ({
              ...point,
              cluster: state.labels[i],
            }))
          )
        }
      },
      onComplete: () => {
        setIsPlaying(false)
      },
    })
    setAnimationEngine(animEngine)

    return () => {
      animEngine.stop()
    }
  }, [])

  // Generate data
  const generateData = useCallback(() => {
    const clusteringData = generateClusteringData(numClusters, pointsPerCluster)
    const newData = clusteringData.map((point) => ({
      x: point[0],
      y: point[1],
      cluster: 0, // Will be assigned by K-Means
    }))
    setData(newData)
  }, [numClusters, pointsPerCluster])

  // Run simulation
  const runSimulation = useCallback(async () => {
    if (data.length === 0) return

    const kmEngine = new KMeansEngine(k)
    const dataPoints = data.map((d) => [d.x, d.y])

    const { frames: simFrames, labels, centroids: finalCentroids, iterations } = kmEngine.runWithFrames(dataPoints, 20)

    setFrames(simFrames)
    setMetrics({
      inertia: kmEngine.getState().convergenceHistory[kmEngine.getState().convergenceHistory.length - 1] || 0,
      iterations: iterations,
    })

    setEngine(kmEngine)
    setCentroids(finalCentroids.map((c) => ({ x: c[0], y: c[1] })))

    // Update data with final labels
    const finalData = data.map((point, i) => ({
      ...point,
      cluster: labels[i],
    }))
    setData(finalData)

    // Set frames in animation engine
    if (animationEngine) {
      animationEngine.setFrames(simFrames)
      setCurrentFrame(0)
    }
  }, [data, k, animationEngine])

  // Initial data generation and simulation
  useEffect(() => {
    generateData()
  }, [generateData])

  useEffect(() => {
    if (data.length > 0 && data[0].cluster === 0) {
      runSimulation().then(() => {
        setIsLoading(false)
      })
    }
  }, [data, runSimulation])

  // Handle play/pause
  const handlePlay = () => {
    if (animationEngine && frames.length > 0) {
      animationEngine.play()
      setIsPlaying(true)
    }
  }

  const handlePause = () => {
    if (animationEngine) {
      animationEngine.pause()
      setIsPlaying(false)
    }
  }

  const handleStop = () => {
    if (animationEngine) {
      animationEngine.stop()
      setIsPlaying(false)
      setCurrentFrame(0)
      // Reset data clusters
      setData((prev) => prev.map((point) => ({ ...point, cluster: 0 })))
      setCentroids([])
    }
  }

  const handleSeek = (frame: number) => {
    if (animationEngine) {
      animationEngine.seek(frame)
    }
  }

  const handleSpeedChange = (speed: number) => {
    if (animationEngine) {
      animationEngine.setSpeed(speed)
    }
  }

  const handleReset = () => {
    handleStop()
    setData((prev) => prev.map((point) => ({ ...point, cluster: 0 })))
    setTimeout(() => runSimulation(), 100)
  }

  const handleRegenerateData = () => {
    handleStop()
    generateData()
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold mb-2">K-Means Clustering</h1>
          <p className="text-muted-foreground">
            Watch centroids converge to cluster centers through iterative optimization
          </p>
        </div>
      </header>

      {/* Main content */}
      <main className="container mx-auto px-4 py-6">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Visualization */}
          <div className="lg:col-span-2 space-y-4">
            <Card>
              <CardContent className="p-4">
                <div className="w-full flex justify-center relative">
                  {isLoading && (
                    <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-10">
                      <div className="text-center">
                        <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
                        <p className="text-muted-foreground">Loading simulation...</p>
                      </div>
                    </div>
                  )}
                  <ClusterPlot
                    data={data}
                    centroids={centroids}
                    width={600}
                    height={450}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Animation controls */}
            <AnimationControls
              isPlaying={isPlaying}
              currentFrame={currentFrame}
              totalFrames={frames.length}
              speed={parameters.animationSpeed ?? 1}
              onPlay={handlePlay}
              onPause={handlePause}
              onStop={handleStop}
              onSeek={handleSeek}
              onSpeedChange={handleSpeedChange}
            />

            {/* Metrics */}
            <MetricsPanel metrics={metrics} title="Clustering Metrics" />
          </div>

          {/* Parameters */}
          <div className="space-y-4">
            <ParameterPanel
              parameters={[
                {
                  name: 'k',
                  type: 'slider',
                  label: 'Number of Clusters (K)',
                  min: 2,
                  max: 10,
                  step: 1,
                  defaultValue: 3,
                },
                {
                  name: 'numClusters',
                  type: 'slider',
                  label: 'True Clusters',
                  min: 2,
                  max: 5,
                  step: 1,
                  defaultValue: 3,
                },
                {
                  name: 'pointsPerCluster',
                  type: 'slider',
                  label: 'Points per Cluster',
                  min: 10,
                  max: 100,
                  step: 10,
                  defaultValue: 30,
                },
              ]}
              values={parameters}
              onChange={updateParameter}
              title="Hyperparameters"
            />

            <Card>
              <CardContent className="p-4 space-y-2">
                <Button onClick={handleReset} className="w-full mb-2" variant="outline">
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Reset Simulation
                </Button>
                <Button onClick={handleRegenerateData} className="w-full" variant="outline">
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Regenerate Data
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4 space-y-2">
                <h3 className="font-semibold">How it works</h3>
                <p className="text-sm text-muted-foreground">
                  K-Means clustering partitions data into K clusters by iteratively:
                  1) Assigning points to nearest centroid, 2) Updating centroids to
                  the mean of assigned points. This continues until convergence.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
