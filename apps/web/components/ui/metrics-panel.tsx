'use client'

import * as React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from './card'
import { formatNumber, formatPercent } from '../../lib/utils'
import { cn } from '../../lib/utils'

export interface Metric {
  label: string
  value: number
  format?: 'number' | 'percent' | 'scientific'
  decimals?: number
}

export interface MetricsPanelProps {
  metrics: Record<string, number>
  title?: string
  className?: string
}

export function MetricsPanel({ metrics, title = 'Metrics', className }: MetricsPanelProps) {
  const metricEntries = Object.entries(metrics)

  if (metricEntries.length === 0) {
    return null
  }

  return (
    <Card className={cn('w-full', className)}>
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          {metricEntries.map(([key, value]) => {
            const displayValue =
              key.toLowerCase().includes('accuracy') || key.toLowerCase().includes('r2')
                ? formatPercent(value)
                : formatNumber(value, 4)

            return (
              <div key={key} className="space-y-1">
                <div className="text-sm text-muted-foreground capitalize">
                  {key.replace(/([A-Z])/g, ' $1').trim()}
                </div>
                <div className="text-xl font-semibold tabular-nums">{displayValue}</div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
