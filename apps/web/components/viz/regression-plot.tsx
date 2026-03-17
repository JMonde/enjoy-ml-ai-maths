'use client'

import * as React from 'react'
import { useEffect, useRef } from 'react'
import * as d3 from 'd3'

export interface RegressionPlotProps {
  data: { x: number; y: number }[]
  line?: { slope: number; intercept: number }
  width?: number
  height?: number
  showResiduals?: boolean
  className?: string
}

export function RegressionPlot({
  data,
  line,
  width = 600,
  height = 400,
  showResiduals = true,
  className,
}: RegressionPlotProps) {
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

    // Add padding to extents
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

    // Residuals
    if (showResiduals && line) {
      g.selectAll('.residual')
        .data(data)
        .enter()
        .append('line')
        .attr('class', 'residual')
        .attr('x1', (d) => xScale(d.x))
        .attr('y1', (d) => yScale(d.y))
        .attr('x2', (d) => xScale(d.x))
        .attr('y2', (d) => yScale(line.slope * d.x + line.intercept))
        .attr('stroke', '#94a3b8')
        .attr('stroke-width', 1)
        .attr('stroke-dasharray', '4,4')
    }

    // Points
    g.selectAll('.point')
      .data(data)
      .enter()
      .append('circle')
      .attr('class', 'point')
      .attr('cx', (d) => xScale(d.x))
      .attr('cy', (d) => yScale(d.y))
      .attr('r', 5)
      .attr('fill', '#3B82F6')
      .attr('opacity', 0.7)
      .attr('stroke', '#1d4ed8')
      .attr('stroke-width', 1)

    // Regression line
    if (line) {
      const xMin = xExtent[0] - xPadding
      const xMax = xExtent[1] + xPadding
      const yMin = line.slope * xMin + line.intercept
      const yMax = line.slope * xMax + line.intercept

      g.append('line')
        .attr('x1', xScale(xMin))
        .attr('y1', yScale(yMin))
        .attr('x2', xScale(xMax))
        .attr('y2', yScale(yMax))
        .attr('stroke', '#ef4444')
        .attr('stroke-width', 2)
    }
  }, [data, line, width, height, showResiduals])

  return <svg ref={svgRef} width={width} height={height} className={className} />
}
