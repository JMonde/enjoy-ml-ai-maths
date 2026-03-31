'use client'

import * as React from 'react'
import { useState, useEffect, useCallback } from 'react'
import { useAppStore } from '../../../lib/store'
import { AnimationControls } from '../../../components/ui/animation-controls'
import { ParameterPanel } from '../../../components/ui/parameter-panel'
import { MetricsPanel } from '../../../components/ui/metrics-panel'
import { RegressionPlot } from '../../../components/viz/regression-plot'
import { Button } from '../../../components/ui/button'
import { Card, CardContent } from '../../../components/ui/card'
import { LinearRegressionEngine, generateRegressionData } from '@enjoy-ml/ml-core'
import { AnimationEngine } from '@enjoy-ml/animation-engine'
import { RotateCcw, RefreshCw, Loader2 } from 'lucide-react'

export default function LinearRegressionPage() {
  const { parameters, updateParameter } = useAppStore()

  const [_engine, setEngine] = useState<LinearRegressionEngine | null>(null)
  const [animationEngine, setAnimationEngine] = useState<AnimationEngine | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentFrame, setCurrentFrame] = useState(0)
  const [frames, setFrames] = useState<any[]>([])
  const [metrics, setMetrics] = useState<Record<string, number>>({})
  const [data, setData] = useState<{ x: number; y: number }[]>([])
  const [line, setLine] = useState<{ slope: number; intercept: number } | undefined>()
  const [isLoading, setIsLoading] = useState(true)

  const learningRate = parameters.learningRate ?? 0.01
  const epochs = parameters.epochs ?? 100
  const noise = parameters.noise ?? 0.1
  const numPoints = parameters.numPoints ?? 50

  // Initialize animation engine
  useEffect(() => {
    const animEngine = new AnimationEngine({ fps: 20 })
    animEngine.on({
      onFrame: (frameIndex, state) => {
        setCurrentFrame(frameIndex)
        if (state?.line) {
          setLine(state.line)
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
    const { x, y } = generateRegressionData({
      numPoints,
      noise,
      slope: 2,
      intercept: 1,
    })
    const newData = x.map((val, i) => ({ x: val, y: y[i] }))
    setData(newData)
  }, [numPoints, noise])

  // Run simulation
  const runSimulation = useCallback(async () => {
    if (data.length === 0) return

    const lrEngine = new LinearRegressionEngine()
    const xData = data.map((d) => d.x)
    const yData = data.map((d) => d.y)

    const { result, frames: simFrames } = await lrEngine.trainWithFrames(
      { x: xData, y: yData },
      { learningRate, epochs }
    )

    setFrames(simFrames)
    setMetrics({
      mse: result.metrics.mse || 0,
      r2: result.metrics.r2 || 0,
    })

    setEngine(lrEngine)

    // Set frames in animation engine
    if (animationEngine) {
      animationEngine.setFrames(simFrames)
      setCurrentFrame(0)
      setLine(undefined)
    }
  }, [data, learningRate, epochs, animationEngine])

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
      setLine(undefined)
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
          <h1 className="text-3xl font-bold mb-2">Linear Regression</h1>
          <p className="text-muted-foreground">
            Fit a line to data points with real-time training visualization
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
                  <RegressionPlot
                    data={data}
                    line={line}
                    width={600}
                    height={400}
                    showResiduals={true}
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
            <MetricsPanel metrics={metrics} title="Training Metrics" />
          </div>

          {/* Parameters */}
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
                  name: 'noise',
                  type: 'slider',
                  label: 'Noise Level',
                  min: 0,
                  max: 0.5,
                  step: 0.01,
                  defaultValue: 0.1,
                },
                {
                  name: 'numPoints',
                  type: 'slider',
                  label: 'Number of Points',
                  min: 10,
                  max: 200,
                  step: 10,
                  defaultValue: 50,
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
                  Linear regression finds the best-fit line by minimizing the sum of squared
                  residuals. The model learns the slope and intercept that minimize the
                  mean squared error.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
