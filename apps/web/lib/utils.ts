import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { useState, useEffect, useCallback } from 'react'

/**
 * Utility for merging Tailwind classes
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Hook for managing loading state with async operations
 */
export function useLoading<T>(asyncFn: () => Promise<T>, deps: any[] = []): { data: T | null; isLoading: boolean; error: Error | null; reload: () => void } {
  const [data, setData] = useState<T | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const execute = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)
      const result = await asyncFn()
      setData(result)
    } catch (err) {
      setError(err as Error)
    } finally {
      setIsLoading(false)
    }
  }, deps)

  useEffect(() => {
    execute()
  }, [execute])

  return { data, isLoading, error, reload: execute }
}

/**
 * Format number for display
 */
export function formatNumber(num: number, decimals: number = 4): string {
  if (Number.isNaN(num)) return 'NaN'
  if (!Number.isFinite(num)) return num > 0 ? '∞' : '-∞'
  return num.toFixed(decimals)
}

/**
 * Format percentage
 */
export function formatPercent(num: number, decimals: number = 2): string {
  return `${(num * 100).toFixed(decimals)}%`
}

/**
 * Clamp number between min and max
 */
export function clamp(num: number, min: number, max: number): number {
  return Math.min(Math.max(num, min), max)
}

/**
 * Linear interpolation
 */
export function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * t
}

/**
 * Generate gradient color between two colors
 */
export function interpolateColor(color1: string, color2: string, factor: number): string {
  // Simple implementation - in production would parse hex/rgb properly
  factor = clamp(factor, 0, 1)
  return factor < 0.5 ? color1 : color2
}

/**
 * Local storage utilities
 */
export const storage = {
  get<T>(key: string, defaultValue?: T): T | undefined {
    if (typeof window === 'undefined') return defaultValue
    try {
      const item = localStorage.getItem(key)
      return item ? JSON.parse(item) : defaultValue
    } catch {
      return defaultValue
    }
  },

  set<T>(key: string, value: T): void {
    if (typeof window === 'undefined') return
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      console.warn('Failed to save to localStorage')
    }
  },

  remove(key: string): void {
    if (typeof window === 'undefined') return
    localStorage.removeItem(key)
  },
}

/**
 * Experiment persistence
 */
export interface Experiment {
  id: string
  conceptId: string
  parameters: Record<string, any>
  createdAt: number
  updatedAt: number
  data: any
}

export const experimentStorage = {
  save(experiment: Experiment): void {
    const experiments = storage.get<Experiment[]>('ml-experiments', []) || []
    const index = experiments.findIndex((e) => e.id === experiment.id)
    if (index >= 0) {
      experiments[index] = experiment
    } else {
      experiments.push(experiment)
    }
    storage.set('ml-experiments', experiments)
  },

  load(id: string): Experiment | null {
    const experiments = storage.get<Experiment[]>('ml-experiments', []) || []
    return experiments.find((e) => e.id === id) || null
  },

  list(): Experiment[] {
    return storage.get<Experiment[]>('ml-experiments', []) || []
  },

  delete(id: string): void {
    const experiments = storage.get<Experiment[]>('ml-experiments', []) || []
    const filtered = experiments.filter((e) => e.id !== id)
    storage.set('ml-experiments', filtered)
  },
}
