'use client'

import * as React from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera, Grid } from '@react-three/drei'
import { LossSurface } from './loss-surface'
import { DescentPath } from './descent-path'
import type { Vector3 } from 'three'

export interface LossSurface3DProps {
  functionType: 'quadratic' | 'rosenbrock' | 'beale'
  path?: Vector3[]
  currentPosition?: Vector3
  range?: number
  resolution?: number
  className?: string
}

export function LossSurface3D({
  functionType,
  path = [],
  currentPosition,
  range = 3,
  resolution = 50,
  className,
}: LossSurface3DProps) {
  return (
    <div className={className}>
      <Canvas>
        <PerspectiveCamera makeDefault position={[5, 5, 5]} fov={50} />
        <OrbitControls enableDamping dampingFactor={0.05} />

        {/* Lighting */}
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1} />

        {/* Surface */}
        <LossSurface functionType={functionType} range={range} resolution={resolution} />

        {/* Path */}
        {path.length > 0 && <DescentPath path={path} />}

        {/* Current position marker */}
        {currentPosition && (
          <mesh position={currentPosition}>
            <sphereGeometry args={[0.15, 16, 16]} />
            <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.5} />
          </mesh>
        )}

        {/* Grid */}
        <Grid
          args={[range * 2, range * 2]}
          cellSize={0.5}
          cellThickness={0.5}
          cellColor="#6b7280"
          sectionSize={range}
          sectionThickness={1}
          sectionColor="#374151"
          fadeDistance={20}
          fadeStrength={1}
          position={[0, -0.01, 0]}
        />
      </Canvas>
    </div>
  )
}
