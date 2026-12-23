import { useCallback } from 'react'
import { random, useCanvas, type Draw } from '../hooks/useCanvas'

type Kind = 'confetti' | 'star' | 'heart'
interface Piece { kind: Kind; x: number; y: number; size: number; speed: number; phase: number; color: string }

const CONFETTI = ['#e8b84b', '#ffd97a', '#c0223b', '#8f1026']

// left %, top %, size in rem. Kept to the edges, clear of the summary card.
const HEARTS = [[6, 12, 2.6], [88, 9, 1.8], [3, 48, 1.6], [92, 40, 2.8], [10, 82, 2], [86, 76, 1.7]]

/** Celebration layer: gold and red confetti, snow stars and drifting hearts. */
export default function FloatingHearts() {
  const setup = useCallback((): Draw => {
    const count = window.innerWidth < 640 ? 55 : 110
    const pieces: Piece[] = Array.from({ length: count }, (_, i) => {
      const kind: Kind = i % 7 === 0 ? 'heart' : i % 3 === 0 ? 'star' : 'confetti'
      return {
        kind,
        x: Math.random(),
        y: Math.random(),
        size: random(3, 7),
        speed: random(25, 70),
        phase: random(0, 6.3),
        color: kind === 'star' ? '#fff' : kind === 'heart' ? '#ff7b8b' : CONFETTI[i % CONFETTI.length],
      }
    })
    let time = 0

    return (ctx, width, height, dt) => {
      time += dt
      for (const p of pieces) {
        const s = p.size
        p.y += (p.speed * (p.kind === 'confetti' ? 1 : 0.55) * dt) / height
        if (p.y > 1.05) p.y = -0.05
        ctx.save()
        ctx.translate(p.x * width + Math.sin(time + p.phase) * 22, p.y * height)
        ctx.fillStyle = p.color
        ctx.globalAlpha = p.kind === 'star' ? 0.5 + 0.5 * Math.sin(time * 4 + p.phase) : 0.85
        ctx.beginPath()
        if (p.kind === 'confetti') {
          ctx.rotate(time * 1.5 + p.phase)
          ctx.scale(Math.cos(time * 3 + p.phase), 1) // tumbling in depth
          ctx.rect(-s / 2, -s, s, s * 2)
        } else if (p.kind === 'star') {
          for (let i = 0; i < 8; i++) {
            const r = i % 2 ? s * 0.25 : s
            ctx.lineTo(Math.cos((i * Math.PI) / 4) * r, Math.sin((i * Math.PI) / 4) * r)
          }
        } else {
          ctx.moveTo(0, s)
          ctx.bezierCurveTo(-s * 2, -s * 0.4, -s * 0.7, -s * 1.6, 0, -s * 0.5)
          ctx.bezierCurveTo(s * 0.7, -s * 1.6, s * 2, -s * 0.4, 0, s)
        }
        ctx.fill()
        ctx.restore()
      }
    }
  }, [])
  const ref = useCanvas(setup)

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
      <canvas ref={ref} className="absolute inset-0 size-full" />
      {HEARTS.map(([left, top, size], i) => (
        <span key={i} className="heart-3d" style={{ left: `${left}%`, top: `${top}%`, fontSize: `${size}rem` }}>
          <span style={{ animationDelay: `-${i * 0.9}s` }}>♥</span>
        </span>
      ))}
    </div>
  )
}
