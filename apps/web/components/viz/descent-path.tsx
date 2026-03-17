'use client'

import * as React from 'react'
import { useMemo } from 'react'
import * as THREE from 'three'
import type { Vector3 } from 'three'

export interface DescentPathProps {
  path: Vector3[]
  color?: string
}

export function DescentPath({ path, color = '#ef4444' }: DescentPathProps) {
  const lineGeometry = useMemo(() => {
    if (path.length < 2) return null

    const points = path.map((p) => new THREE.Vector3(p.x, p.y, p.z))
    const curve = new THREE.CatmullRomCurve3(points)
    const tubeGeometry = new THREE.TubeGeometry(curve, path.length * 2, 0.05, 8, false)

    return tubeGeometry
  }, [path])

  const pointsGeometry = useMemo(() => {
    if (path.length === 0) return null

    const geometry = new THREE.BufferGeometry()
    const positions = new Float32Array(path.length * 3)

    path.forEach((point, i) => {
      positions[i * 3] = point.x
      positions[i * 3 + 1] = point.y
      positions[i * 3 + 2] = point.z
    })

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return geometry
  }, [path])

  if (!lineGeometry || !pointsGeometry) {
    return null
  }

  return (
    <group>
      {/* Path line */}
      <mesh geometry={lineGeometry}>
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.3} />
      </mesh>

      {/* Path points */}
      <points geometry={pointsGeometry}>
        <pointsMaterial color={color} size={0.1} />
      </points>
    </group>
  )
}
