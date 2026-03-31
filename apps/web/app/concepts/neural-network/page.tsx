'use client'

import * as React from 'react'
import { useState, useEffect, useCallback } from 'react'
import { useAppStore } from '../../../lib/store'
import { AnimationControls } from '../../../components/ui/animation-controls'
import { ParameterPanel } from '../../../components/ui/parameter-panel'
import { MetricsPanel } from '../../../components/ui/metrics-panel'
import { NeuralNetworkViz } from '../../../components/viz/neural-network-viz'
import { ClusterPlot } from '../../../components/viz/cluster-plot'
import { Button } from '../../../components/ui/button'
import { Card, CardContent } from '../../../components/ui/card'
import { NeuralNetworkEngine, generateClassificationData } from '@enjoy-ml/ml-core'
import { AnimationEngine } from '@enjoy-ml/animation-engine'
import { RotateCcw, RefreshCw, Loader2 } from 'lucide-react'

export default function NeuralNetworkPage() {
  const { parameters, updateParameter } = useAppStore()

  const [_engine, setEngine] = useState<NeuralNetworkEngine | null>(null)
  const [animationEngine, setAnimationEngine] = useState<AnimationEngine | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentFrame, setCurrentFrame] = useState(0)
  const [frames, setFrames] = useState<any[]>([])
  const [metrics, setMetrics] = useState<Record<string, number>>({})
  const [data, setData] = useState<{ x: number; y: number; cluster?: number }[]>([])
  const [_decisionBoundary, setDecisionBoundary] = useState<{ x: number; y: number; class: number }[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const learningRate = parameters.learningRate ?? 0.01
  const epochs = parameters.epochs ?? 100
  const hiddenUnits = parameters.hiddenUnits ?? 8
  const dataType = parameters.dataType ?? 'blobs'

  // Initialize animation engine
  useEffect(() => {
    const animEngine = new AnimationEngine({ fps: 15 })
    animEngine.on({
      onFrame: (frameIndex, _state) => {
        setCurrentFrame(frameIndex)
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
    const type = dataType as 'blobs' | 'moons' | 'circles'
    const { x, y } = generateClassificationData(type, 100)
    const newData = x.map((val, i) => ({
      x: val[0],
      y: val[1],
      cluster: y[i],
    }))
    setData(newData)
  }, [dataType])

  // Run simulation
  const runSimulation = useCallback(async () => {
    if (data.length === 0) return

    const nnEngine = new NeuralNetworkEngine(2, hiddenUnits, 1)
    const xData = data.map((d) => [d.x, d.y])
    const yData = data.map((d) => d.cluster ?? 0)

    const { result, frames: simFrames } = await nnEngine.trainWithFrames(
      { x: xData, y: yData },
      { learningRate, epochs }
    )

    setFrames(simFrames)
    setMetrics({
      accuracy: result.metrics.accuracy || 0,
      loss: result.lossHistory[result.lossHistory.length - 1] || 0,
    })

    setEngine(nnEngine)

    // Generate decision boundary
    const boundary: { x: number; y: number; class: number }[] = []
    const resolution = 30
    for (let i = 0; i <= resolution; i++) {
      for (let j = 0; j <= resolution; j++) {
        const x = -4 + (8 * i) / resolution
        const y = -4 + (8 * j) / resolution
        const pred = await nnEngine.predict([[x, y]])
        boundary.push({
          x,
          y,
          class: pred[0][0] > 0.5 ? 1 : 0,
        })
      }
    }
    setDecisionBoundary(boundary)

    // Set frames in animation engine
    if (animationEngine) {
      animationEngine.setFrames(simFrames)
      setCurrentFrame(0)
    }
  }, [data, hiddenUnits, learningRate, epochs, animationEngine])

  // Initial data generation and simulation
  useEffect(() => {
    generateData()
  }, [generateData])

  useEffect(() => {
    if (data.length > 0) {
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
    runSimulation()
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
          <h1 className="text-3xl font-bold mb-2">Neural Networks</h1>
          <p className="text-muted-foreground">
            Visualize forward propagation and backpropagation in a neural network
          </p>
        </div>
      </header>

      {/* Main content */}
      <main className="container mx-auto px-4 py-6">
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Left column - Visualizations */}
          <div className="space-y-4">
            <Card>
              <CardContent className="p-4">
                <h3 className="font-semibold mb-4">Network Architecture</h3>
                <div className="w-full flex justify-center relative">
                  {isLoading && (
                    <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-10">
                      <div className="text-center">
                        <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
                        <p className="text-muted-foreground">Loading simulation...</p>
                      </div>
                    </div>
                  )}
                  <NeuralNetworkViz
                    layerSizes={[2, hiddenUnits, 1]}
                    width={400}
                    height={300}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <h3 className="font-semibold mb-4">Decision Boundary</h3>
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
                    width={400}
                    height={300}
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
          </div>

          {/* Right column - Parameters and Metrics */}
          <div className="space-y-4">
            <ParameterPanel
              parameters={[
                {
                  name: 'learningRate',
                  type: 'slider',
                  label: 'Learning Rate',
                  min: 0.001,
                  max: 0.1,
                  step: 0.001,
                  defaultValue: 0.01,
                },
                {
                  name: 'epochs',
                  type: 'slider',
                  label: 'Epochs',
                  min: 10,
                  max: 500,
                  step: 10,
                  defaultValue: 100,
                },
                {
                  name: 'hiddenUnits',
                  type: 'slider',
                  label: 'Hidden Units',
                  min: 2,
                  max: 16,
                  step: 1,
                  defaultValue: 8,
                },
                {
                  name: 'dataType',
                  type: 'select',
                  label: 'Dataset',
                  defaultValue: 'blobs',
                  options: [
                    { label: 'Two Blobs', value: 'blobs' },
                    { label: 'Two Moons', value: 'moons' },
                    { label: 'Concentric Circles', value: 'circles' },
                  ],
                },
              ]}
              values={parameters}
              onChange={updateParameter}
              title="Hyperparameters"
            />

            <MetricsPanel metrics={metrics} title="Training Metrics" />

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
                  Neural networks learn by adjusting weights through backpropagation.
                  The network computes predictions (forward pass), calculates error,
                  and updates weights to minimize loss (backward pass).
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
