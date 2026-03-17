'use client'

import * as React from 'react'
import { Button } from './button'
import { Slider } from './slider'
import { Play, Pause, Square, StepBack, StepForward, FastForward } from 'lucide-react'
import { cn } from '../../lib/utils'

export interface AnimationControlsProps {
  isPlaying: boolean
  currentFrame: number
  totalFrames: number
  speed: number
  onPlay: () => void
  onPause: () => void
  onStop: () => void
  onSeek: (frame: number) => void
  onSpeedChange: (speed: number) => void
  onStepForward?: () => void
  onStepBackward?: () => void
  className?: string
}

export function AnimationControls({
  isPlaying,
  currentFrame,
  totalFrames,
  speed,
  onPlay,
  onPause,
  onStop,
  onSeek,
  onSpeedChange,
  onStepForward,
  onStepBackward,
  className,
}: AnimationControlsProps) {
  return (
    <div className={cn('w-full p-4 border-t bg-card', className)}>
      <div className="flex items-center gap-4">
        {/* Playback controls */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onStepBackward}
            disabled={currentFrame === 0}
            title="Step backward"
          >
            <StepBack className="w-4 h-4" />
          </Button>

          {isPlaying ? (
            <Button variant="outline" size="sm" onClick={onPause} title="Pause">
              <Pause className="w-4 h-4" />
            </Button>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={onPlay}
              disabled={currentFrame >= totalFrames - 1}
              title="Play"
            >
              <Play className="w-4 h-4" />
            </Button>
          )}

          <Button variant="outline" size="sm" onClick={onStop} title="Stop">
            <Square className="w-4 h-4" />
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={onStepForward}
            disabled={currentFrame >= totalFrames - 1}
            title="Step forward"
          >
            <StepForward className="w-4 h-4" />
          </Button>
        </div>

        {/* Timeline slider */}
        <div className="flex-1">
          <Slider
            value={currentFrame}
            min={0}
            max={Math.max(0, totalFrames - 1)}
            step={1}
            onValueChange={onSeek}
            showValue={false}
          />
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span>Frame {currentFrame}</span>
            <span>{totalFrames > 0 ? totalFrames - 1 : 0}</span>
          </div>
        </div>

        {/* Speed control */}
        <div className="flex items-center gap-2">
          <FastForward className="w-4 h-4 text-muted-foreground" />
          <select
            value={speed}
            onChange={(e) => onSpeedChange(parseFloat(e.target.value))}
            className="h-8 text-sm border rounded-md px-2 bg-background"
          >
            <option value={0.25}>0.25x</option>
            <option value={0.5}>0.5x</option>
            <option value={1}>1x</option>
            <option value={2}>2x</option>
            <option value={4}>4x</option>
          </select>
        </div>
      </div>
    </div>
  )
}
