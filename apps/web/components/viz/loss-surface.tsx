'use client'

import * as React from 'react'
import { useMemo } from 'react'
import * as THREE from 'three'

export interface LossSurfaceProps {
  functionType: 'quadratic' | 'rosenbrock' | 'beale'
  range?: number
  resolution?: number
}

export function LossSurface({
  functionType,
  range = 3,
  resolution = 50,
}: LossSurfaceProps) {
  const geometry = useMemo(() => {
    const points: THREE.Vector3[] = []
    const colors: number[] = []

    // Color gradient from blue to purple to pink
    const color1 = new THREE.Color('#3B82F6') // blue
    const color2 = new THREE.Color('#8B5CF6') // purple
    const color3 = new THREE.Color('#EC4899') // pink

    for (let i = 0; i <= resolution; i++) {
      for (let j = 0; j <= resolution; j++) {
        const x = -range + (2 * range * i) / resolution
        const z = -range + (2 * range * j) / resolution

        // Calculate loss
        let y = 0
        switch (functionType) {
          case 'quadratic': {
            y = x * x + z * z
            break
          }
          case 'rosenbrock': {
            const a = 1
            const b = 100
            y = Math.pow(a - x, 2) + b * Math.pow(z - x * x, 2)
            break
          }
          case 'beale': {
            const term1 = Math.pow(1.5 - x + x * z, 2)
            const term2 = Math.pow(2.25 - x + x * z * z, 2)
            const term3 = Math.pow(2.625 - x + x * z * z * z, 2)
            y = term1 + term2 + term3
            break
          }
        }

        // Clamp height for visualization
        y = Math.min(y, range * 2)

        points.push(new THREE.Vector3(x, y, z))

        // Color based on height
        const normalizedHeight = y / (range * 2)
        const color = normalizedHeight < 0.5
          ? color1.clone().lerp(color2, normalizedHeight * 2)
          : color2.clone().lerp(color3, (normalizedHeight - 0.5) * 2)
        colors.push(color.r, color.g, color.b)
      }
    }

    // Create surface geometry
    const surfaceGeometry = new THREE.BufferGeometry()
    const positions = new Float32Array(points.length * 3)
    const colorArray = new Float32Array(colors.length * 3)
    const indices: number[] = []

    points.forEach((point, i) => {
      positions[i * 3] = point.x
      positions[i * 3 + 1] = point.y
      positions[i * 3 + 2] = point.z
    })

    colors.forEach((_, i) => {
      colorArray[i] = colors[i]
    })

    // Create indices for triangle mesh
    for (let i = 0; i < resolution; i++) {
      for (let j = 0; j < resolution; j++) {
        const a = i * (resolution + 1) + j
        const b = a + 1
        const c = (i + 1) * (resolution + 1) + j
        const d = c + 1

        indices.push(a, c, b)
        indices.push(b, c, d)
      }
    }

    surfaceGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    surfaceGeometry.setAttribute('color', new THREE.BufferAttribute(colorArray, 3))
    surfaceGeometry.setIndex(indices)
    surfaceGeometry.computeVertexNormals()

    return surfaceGeometry
  }, [functionType, range, resolution])

  return (
    <mesh geometry={geometry} rotation={[-Math.PI / 2, 0, 0]}>
      <meshStandardMaterial vertexColors side={THREE.DoubleSide} />
    </mesh>
  )
}
