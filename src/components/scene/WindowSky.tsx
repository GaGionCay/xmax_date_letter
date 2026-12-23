import { useCallback } from 'react'
import { random, useCanvas, type Draw } from '../../hooks/useCanvas'

interface Flake { x: number; y: number; depth: number; phase: number }

/** Snow falling outside the window, with drifting wind and a little flutter. */
export default function WindowSky() {
  const setup = useCallback((): Draw => {
    const flakes: Flake[] = Array.from({ length: 90 }, () => ({
      x: Math.random(),
      y: Math.random(),
      depth: random(0.3, 1),
      phase: random(0, 6.3),
    }))
    let time = 0

    return (ctx, width, height, dt) => {
      time += dt
      const k = width / 488 // the window is 488 picture pixels wide
      const wind = Math.sin(time * 0.23) * 14 + 6

      for (const f of flakes) {
        f.y += ((12 + f.depth * 30) * k * dt) / height
        f.x += ((wind * f.depth + Math.sin(time * 1.7 + f.phase) * 9) * k * dt) / width
        if (f.y > 1) f.y -= 1
        f.x = (f.x + 1) % 1
        ctx.globalAlpha = 0.25 + f.depth * 0.55
        ctx.fillStyle = '#fff'
        ctx.beginPath()
        ctx.arc(f.x * width, f.y * height, f.depth * 2.2 * k, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
    }
  }, [])

  return <canvas ref={useCanvas(setup)} className="absolute inset-0 size-full" />
}
