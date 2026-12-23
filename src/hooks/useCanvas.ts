import { useEffect, useRef } from 'react'

export type Draw = (ctx: CanvasRenderingContext2D, width: number, height: number, dt: number) => void

/**
 * Runs a draw loop on a canvas sized to its box. `setup` returns the draw
 * function and holds that canvas's particle state. With reduced motion a single
 * still frame is drawn instead of looping.
 */
export function useCanvas(setup: () => Draw) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const draw = setup()
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let last = 0

    const render = (dt: number) => {
      const scale = Math.min(window.devicePixelRatio || 1, 2)
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      if (canvas.width !== Math.round(width * scale) || canvas.height !== Math.round(height * scale)) {
        canvas.width = Math.round(width * scale)
        canvas.height = Math.round(height * scale)
      }
      ctx.setTransform(scale, 0, 0, scale, 0, 0)
      ctx.clearRect(0, 0, width, height)
      draw(ctx, width, height, dt)
    }
    const loop = (now: number) => {
      // Cap the step so returning to a hidden tab doesn't teleport everything.
      render(last ? Math.min((now - last) / 1000, 0.05) : 0)
      last = now
      frame = requestAnimationFrame(loop)
    }
    const start = () => {
      cancelAnimationFrame(frame)
      last = 0
      if (reduced.matches) render(0)
      else frame = requestAnimationFrame(loop)
    }

    const resize = new ResizeObserver(() => reduced.matches && render(0))
    resize.observe(canvas)
    reduced.addEventListener('change', start)
    start()
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      reduced.removeEventListener('change', start)
    }
  }, [setup])

  return ref
}

export const random = (min: number, max: number) => min + Math.random() * (max - min)
