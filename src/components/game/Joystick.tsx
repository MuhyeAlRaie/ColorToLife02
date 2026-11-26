'use client'

import { useRef } from 'react'

/**
 * Touch virtual joystick for mobile gameplay. Reports normalized
 * x/y in [-1,1]; y is +1 forward (up).
 */
export default function Joystick({
  onChange,
  size = 120,
}: {
  onChange: (x: number, y: number) => void
  size?: number
}) {
  const baseRef = useRef<HTMLDivElement | null>(null)
  const knobRef = useRef<HTMLDivElement | null>(null)
  const activeId = useRef<number | null>(null)

  const update = (clientX: number, clientY: number) => {
    const base = baseRef.current
    const knob = knobRef.current
    if (!base || !knob) return
    const rect = base.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    let dx = (clientX - cx) / (rect.width / 2)
    let dy = (clientY - cy) / (rect.height / 2)
    const mag = Math.hypot(dx, dy)
    if (mag > 1) {
      dx /= mag
      dy /= mag
    }
    knob.style.transform = `translate(${dx * (rect.width / 2 - 24)}px, ${dy * (rect.height / 2 - 24)}px)`
    onChange(dx, -dy)
  }

  const reset = () => {
    const knob = knobRef.current
    if (knob) knob.style.transform = 'translate(0px, 0px)'
    onChange(0, 0)
  }

  return (
    <div
      ref={baseRef}
      className="joystick-base relative"
      style={{ width: size, height: size }}
      onPointerDown={(e) => {
        activeId.current = e.pointerId
        ;(e.target as HTMLElement).setPointerCapture?.(e.pointerId)
        update(e.clientX, e.clientY)
      }}
      onPointerMove={(e) => {
        if (activeId.current === e.pointerId) update(e.clientX, e.clientY)
      }}
      onPointerUp={(e) => {
        if (activeId.current === e.pointerId) {
          activeId.current = null
          reset()
        }
      }}
      onPointerCancel={() => {
        activeId.current = null
        reset()
      }}
      aria-label="Movement joystick"
    >
      <div
        ref={knobRef}
        className="joystick-knob absolute"
        style={{
          width: 48,
          height: 48,
          left: size / 2 - 24,
          top: size / 2 - 24,
        }}
      />
    </div>
  )
}
