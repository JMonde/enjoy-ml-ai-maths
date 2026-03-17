'use client'

import * as React from 'react'
import { Slider } from './slider'
import { Card, CardContent, CardHeader, CardTitle } from './card'
import type { Parameter } from '@enjoy-ml/ml-core'
import { cn } from '../../lib/utils'

export interface ParameterPanelProps {
  parameters: Parameter[]
  values: Record<string, any>
  onChange: (key: string, value: any) => void
  title?: string
  className?: string
}

export function ParameterPanel({
  parameters,
  values,
  onChange,
  title = 'Parameters',
  className,
}: ParameterPanelProps) {
  return (
    <Card className={cn('w-full', className)}>
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {parameters.map((param) => (
          <div key={param.name}>
            {param.type === 'slider' && (
              <Slider
                label={param.label || param.name}
                value={values[param.name] ?? param.defaultValue}
                min={param.min || 0}
                max={param.max || 100}
                step={param.step || 1}
                onValueChange={(value) => onChange(param.name, value)}
              />
            )}

            {param.type === 'select' && (
              <div className="space-y-2">
                <label className="text-sm font-medium">{param.label || param.name}</label>
                <select
                  value={values[param.name] ?? param.defaultValue}
                  onChange={(e) => onChange(param.name, e.target.value)}
                  className="w-full h-10 px-3 rounded-md border bg-background text-sm"
                >
                  {param.options?.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {param.type === 'number' && (
              <div className="space-y-2">
                <label className="text-sm font-medium">{param.label || param.name}</label>
                <input
                  type="number"
                  value={values[param.name] ?? param.defaultValue}
                  onChange={(e) => onChange(param.name, parseFloat(e.target.value))}
                  step={param.step || 1}
                  min={param.min}
                  max={param.max}
                  className="w-full h-10 px-3 rounded-md border bg-background text-sm"
                />
              </div>
            )}

            {param.type === 'boolean' && (
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{param.label || param.name}</span>
                <button
                  onClick={() => onChange(param.name, !values[param.name])}
                  className={cn(
                    'relative w-11 h-6 rounded-full transition-colors',
                    values[param.name] ? 'bg-primary' : 'bg-input'
                  )}
                >
                  <span
                    className={cn(
                      'absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-background transition-transform',
                      values[param.name] ? 'translate-x-5' : 'translate-x-0'
                    )}
                  />
                </button>
              </div>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
