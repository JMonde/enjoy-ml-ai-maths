'use client'

import * as React from 'react'
import { useEffect, useRef } from 'react'
import * as d3 from 'd3'

export interface ClusterPlotProps {
  data: { x: number; y: number; cluster?: number }[]
  centroids?: { x: number; y: number }[]
  width?: number
  height?: number
  className?: string
}

const clusterColors = [
  '#3B82F6', // blue
  '#ef4444', // red
  '#10b981', // green
  '#f59e0b', // amber
  '#8b5cf6', // purple
  '#ec4899', // pink
  '#06b6d4', // cyan
  '#84cc16', // lime
  '#f97316', // orange
  '#14b8a6', // teal
]

export function ClusterPlot({
  data,
  centroids,
  width = 600,
  height = 400,
  className,
}: ClusterPlotProps) {
  const svgRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    if (!svgRef.current || data.length === 0) return

    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const margin = { top: 20, right: 20, bottom: 40, left: 50 }
    const innerWidth = width - margin.left - margin.right
    const innerHeight = height - margin.top - margin.bottom

    // Scales
    const xExtent = d3.extent(data, (d) => d.x) as [number, number]
    const yExtent = d3.extent(data, (d) => d.y) as [number, number]

    const xPadding = (xExtent[1] - xExtent[0]) * 0.1 || 1
    const yPadding = (yExtent[1] - yExtent[0]) * 0.1 || 1

    const xScale = d3.scaleLinear().domain([xExtent[0] - xPadding, xExtent[1] + xPadding]).range([0, innerWidth])
    const yScale = d3.scaleLinear().domain([yExtent[0] - yPadding, yExtent[1] + yPadding]).range([innerHeight, 0])

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`)

    // Axes
    g.append('g')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(d3.axisBottom(xScale))
      .append('text')
      .attr('x', innerWidth / 2)
      .attr('y', 35)
      .attr('fill', 'currentColor')
      .attr('text-anchor', 'middle')
      .text('X')

    g.append('g')
      .call(d3.axisLeft(yScale))
      .append('text')
      .attr('transform', 'rotate(-90)')
      .attr('x', -innerHeight / 2)
      .attr('y', -35)
      .attr('fill', 'currentColor')
      .attr('text-anchor', 'middle')
      .text('Y')

    // Grid
    g.append('g')
      .attr('class', 'grid')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(
        d3.axisBottom(xScale)
          .tickSize(-innerHeight)
          .tickFormat(() => '')
      )
      .style('stroke-opacity', 0.1)

    g.append('g')
      .attr('class', 'grid')
      .call(
        d3.axisLeft(yScale)
          .tickSize(-innerWidth)
          .tickFormat(() => '')
      )
      .style('stroke-opacity', 0.1)

    // Points
    g.selectAll('.point')
      .data(data)
      .enter()
      .append('circle')
      .attr('class', 'point')
      .attr('cx', (d) => xScale(d.x))
      .attr('cy', (d) => yScale(d.y))
      .attr('r', 6)
      .attr('fill', (d) => clusterColors[d.cluster ?? 0] || '#3B82F6')
      .attr('opacity', 0.7)
      .attr('stroke', (d) => {
        const color = d3.color(clusterColors[d.cluster ?? 0] || '#3B82F6')
        return color ? color.darker().toString() : '#1d4ed8'
      })
      .attr('stroke-width', 1)

    // Centroids
    if (centroids && centroids.length > 0) {
      g.selectAll('.centroid')
        .data(centroids)
        .enter()
        .append('polygon')
        .attr('class', 'centroid')
        .attr('points', (_d, _i) => {
          const cx = xScale(_d.x)
          const cy = yScale(_d.y)
          const size = 12

          // Draw triangle marker
          const points = [
            `${cx},${cy - size}`,
            `${cx + size},${cy + size * 0.7}`,
            `${cx - size},${cy + size * 0.7}`,
          ].join(' ')

          return points
        })
        .attr('fill', (_d, i) => clusterColors[i % clusterColors.length])
        .attr('stroke', '#000')
        .attr('stroke-width', 2)
    }
  }, [data, centroids, width, height])

  return <svg ref={svgRef} width={width} height={height} className={className} />
}
