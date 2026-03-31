'use client'

import * as React from 'react'
import { useState, useEffect, useCallback } from 'react'
import { useAppStore } from '../../../lib/store'
import { AnimationControls } from '../../../components/ui/animation-controls'
import { ParameterPanel } from '../../../components/ui/parameter-panel'
import { MetricsPanel } from '../../../components/ui/metrics-panel'
import { LossSurface3D } from '../../../components/viz/loss-surface-3d'
import { Button } from '../../../components/ui/button'
import { Card, CardContent } from '../../../components/ui/card'
import { GradientDescentEngine } from '@enjoy-ml/ml-core'
import { AnimationEngine } from '@enjoy-ml/animation-engine'
import { RotateCcw, Loader2 } from 'lucide-react'
import * as THREE from 'three'

export default function GradientDescentPage() {
  const { parameters, updateParameter } = useAppStore()

  const [_engine, setEngine] = useState<GradientDescentEngine | null>(null)
  const [animationEngine, setAnimationEngine] = useState<AnimationEngine | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentFrame, setCurrentFrame] = useState(0)
  const [frames, setFrames] = useState<any[]>([])
  const [metrics, setMetrics] = useState<Record<string, number>>({})
  const [path, setPath] = useState<THREE.Vector3[]>([])
  const [currentPosition, setCurrentPosition] = useState<THREE.Vector3 | undefined>()
  const [isLoading, setIsLoading] = useState(true)

  const learningRate = parameters.learningRate ?? 0.1
  const epochs = parameters.epochs ?? 100
  const functionType = parameters.functionType ?? 'quadratic'

  // Initialize animation engine
  useEffect(() => {
    const animEngine = new AnimationEngine({ fps: 20 })
    animEngine.on({
      onFrame: (frameIndex, state) => {
        setCurrentFrame(frameIndex)
        if (state?.position) {
          const [x, y] = state.position
          setCurrentPosition(new THREE.Vector3(x, y, 0))
        }
        if (state?.path) {
          const newPath = state.path.map(([x, y]: [number, number]) =>
            new THREE.Vector3(x, y, 0)
          )
          setPath(newPath)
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

  // Run simulation
  const runSimulation = useCallback(async () => {
    const gdEngine = new GradientDescentEngine({
      learningRate,
      epochs,
      functionType,
      startX: -2,
      startY: 2,
    })

    const simFrames = await gdEngine.run()
    setFrames(simFrames)

    const finalState = gdEngine.getState()
    setMetrics({
      finalLoss: finalState.lossHistory[finalState.lossHistory.length - 1] || 0,
      iterations: finalState.lossHistory.length,
    })

    setEngine(gdEngine)

    // Set frames in animation engine
    if (animationEngine) {
      animationEngine.setFrames(simFrames)
      setCurrentFrame(0)
      setPath([])
      setCurrentPosition(undefined)
    }
  }, [learningRate, epochs, functionType, animationEngine])

  // Initial run
  useEffect(() => {
    runSimulation().then(() => {
      setIsLoading(false)
    })
  }, [runSimulation])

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
      setPath([])
      setCurrentPosition(undefined)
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

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold mb-2">Gradient Descent</h1>
          <p className="text-muted-foreground">
            Watch how gradient descent finds the minimum of a loss function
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
                <div className="aspect-video w-full relative">
                  {isLoading && (
                    <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-10">
                      <div className="text-center">
                        <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
                        <p className="text-muted-foreground">Loading simulation...</p>
                      </div>
                    </div>
                  )}
                  <LossSurface3D
                    functionType={functionType}
                    path={path}
                    currentPosition={currentPosition}
                    range={3}
                    resolution={50}
                    className="w-full h-full"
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
                  max: 0.5,
                  step: 0.001,
                  defaultValue: 0.1,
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
                  name: 'functionType',
                  type: 'select',
                  label: 'Loss Function',
                  defaultValue: 'quadratic',
                  options: [
                    { label: 'Quadratic', value: 'quadratic' },
                    { label: 'Rosenbrock', value: 'rosenbrock' },
                    { label: 'Beale', value: 'beale' },
                  ],
                },
              ]}
              values={parameters}
              onChange={updateParameter}
              title="Hyperparameters"
            />

            <Card>
              <CardContent className="p-4">
                <Button onClick={handleReset} className="w-full" variant="outline">
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Reset Simulation
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4 space-y-2">
                <h3 className="font-semibold">How it works</h3>
                <p className="text-sm text-muted-foreground">
                  Gradient descent iteratively moves towards the minimum of the loss function
                  by taking steps proportional to the negative gradient. The learning rate
                  controls the step size.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
