'use client'

import * as React from 'react'
import { useEffect, useRef } from 'react'
import * as d3 from 'd3'

export interface NeuralNetworkVizProps {
  layerSizes?: number[]
  weights?: number[][][]
  activations?: number[][]
  width?: number
  height?: number
  className?: string
}

export function NeuralNetworkViz({
  layerSizes = [2, 8, 1],
  weights,
  activations,
  width = 600,
  height = 400,
  className,
}: NeuralNetworkVizProps) {
  const svgRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    if (!svgRef.current) return

    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const margin = { top: 40, right: 40, bottom: 40, left: 40 }
    const innerWidth = width - margin.left - margin.right
    const innerHeight = height - margin.top - margin.bottom

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`)

    // Calculate node positions
    const numLayers = layerSizes.length
    const layerSpacing = innerWidth / (numLayers - 1 || 1)
    const nodePositions: { x: number; y: number }[][] = []

    for (let layer = 0; layer < numLayers; layer++) {
      const numNodes = layerSizes[layer]
      const nodeSpacing = innerHeight / (numNodes + 1)
      const layerPositions = []

      for (let node = 0; node < numNodes; node++) {
        layerPositions.push({
          x: layer * layerSpacing,
          y: (node + 1) * nodeSpacing,
        })
      }

      nodePositions.push(layerPositions)
    }

    // Draw connections (weights)
    if (weights) {
      for (let layer = 0; layer < weights.length; layer++) {
        const layerWeights = weights[layer]
        for (let i = 0; i < layerWeights.length; i++) {
          for (let j = 0; j < layerWeights[i].length; j++) {
            const weight = layerWeights[i][j]
            const source = nodePositions[layer][i]
            const target = nodePositions[layer + 1]?.[j]

            if (source && target) {
              const opacity = Math.min(Math.abs(weight) * 2, 1)
              const color = weight > 0 ? '#3B82F6' : '#ef4444'

              g.append('line')
                .attr('x1', source.x)
                .attr('y1', source.y)
                .attr('x2', target.x)
                .attr('y2', target.y)
                .attr('stroke', color)
                .attr('stroke-width', Math.abs(weight) * 3)
                .attr('stroke-opacity', opacity * 0.6)
            }
          }
        }
      }
    }

    // Draw nodes
    for (let layer = 0; layer < numLayers; layer++) {
      const positions = nodePositions[layer]

      positions.forEach((pos, nodeIndex) => {
        const activation = activations?.[layer]?.[nodeIndex] ?? 0

        // Node circle
        g.append('circle')
          .attr('cx', pos.x)
          .attr('cy', pos.y)
          .attr('r', 15)
          .attr('fill', '#1e293b')
          .attr('stroke', '#475569')
          .attr('stroke-width', 2)

        // Activation indicator (inner circle)
        if (activation !== 0) {
          g.append('circle')
            .attr('cx', pos.x)
            .attr('cy', pos.y)
            .attr('r', 10 * Math.abs(activation))
            .attr('fill', activation > 0 ? '#3B82F6' : '#ef4444')
            .attr('opacity', 0.7)
        }

        // Layer labels
        if (layer === 0) {
          g.append('text')
            .attr('x', pos.x)
            .attr('y', height - margin.bottom + 20)
            .attr('text-anchor', 'middle')
            .attr('fill', 'currentColor')
            .attr('font-size', '12px')
            .text(`Input ${nodeIndex + 1}`)
        } else if (layer === numLayers - 1) {
          g.append('text')
            .attr('x', pos.x)
            .attr('y', height - margin.bottom + 20)
            .attr('text-anchor', 'middle')
            .attr('fill', 'currentColor')
            .attr('font-size', '12px')
            .text('Output')
        }
      })
    }

    // Layer labels at top
    g.append('text')
      .attr('x', 0)
      .attr('y', -20)
      .attr('fill', 'currentColor')
      .attr('font-size', '14px')
      .text('Input Layer')

    g.append('text')
      .attr('x', innerWidth / 2)
      .attr('y', -20)
      .attr('text-anchor', 'middle')
      .attr('fill', 'currentColor')
      .attr('font-size', '14px')
      .text('Hidden Layer')

    g.append('text')
      .attr('x', innerWidth)
      .attr('y', -20)
      .attr('text-anchor', 'end')
      .attr('fill', 'currentColor')
      .attr('font-size', '14px')
      .text('Output Layer')
  }, [layerSizes, weights, activations, width, height])

  return <svg ref={svgRef} width={width} height={height} className={className} />
}
