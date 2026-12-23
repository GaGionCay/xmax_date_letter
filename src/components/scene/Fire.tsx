import { useCallback } from 'react'
import { random, useCanvas, type Draw } from '../../hooks/useCanvas'
import { point, region } from './geometry'

interface Ember { x: number; y: number; vx: number; vy: number; life: number; size: number }

// left / width / height are percentages of the flame box.
const FLAMES = [
  { left: 2, width: 46, height: 66, color: '#ff5500', seconds: 1.3 },
  { left: 48, width: 46, height: 58, color: '#ff5500', seconds: 1.1 },
  { left: 18, width: 58, height: 92, color: '#ff5500', seconds: 1.6 },
  { left: 16, width: 34, height: 52, color: '#ffaa00', seconds: 0.9 },
  { left: 46, width: 34, height: 48, color: '#ffaa00', seconds: 1.2 },
  { left: 28, width: 38, height: 68, color: '#ffaa00', seconds: 1 },
  { left: 36, width: 24, height: 40, color: '#ffdd00', seconds: 0.8 },
]

const CANDLES = [[57, 281], [98, 276], [130, 290], [268, 299], [296, 297]]

function Embers() {
  const setup = useCallback((): Draw => {
    let embers: Ember[] = []
    let due = 0

    return (ctx, width, height, dt) => {
      const k = width / 180
      due -= dt
      if (due <= 0) {
        // Mostly a trickle, with the occasional pop from the logs.
        const burst = Math.random() < 0.08 ? 14 : 2
        for (let i = 0; i < burst; i++) {
          embers.push({
            x: width * random(0.15, 0.45),
            y: height * random(0.75, 0.88),
            vx: random(-18, 18) * k * (burst > 2 ? 2 : 1),
            vy: -random(0.18, 0.5) * height,
            life: 1,
            size: random(0.6, 1.8) * k,
          })
        }
        due = random(0.05, 0.18)
      }
      ctx.globalCompositeOperation = 'lighter'
      embers = embers.filter((e) => (e.life -= dt * 0.6) > 0)
      for (const e of embers) {
        e.vx += ((width / 2 - e.x) * 0.8 + random(-60, 60) * k) * dt // drawn up the flue
        e.x += e.vx * dt
        e.y += e.vy * dt
        ctx.globalAlpha = e.life
        ctx.fillStyle = 'rgb(255 120 20 / 0.35)'
        ctx.beginPath()
        ctx.arc(e.x, e.y, e.size * 3, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#ffdd66'
        ctx.beginPath()
        ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
    }
  }, [])
  const ref = useCanvas(setup)
  return <canvas ref={ref} className="absolute size-full" />
}

/** Flames, sparks and amber light over the painted hearth. No wrapper, so blending reaches the picture. */
export default function Fire() {
  return (
    <>
      <div className="fire-glow" style={region(-150, 280, 490, 860)} />
      <div className="absolute" style={region(106, 500, 206, 628)}>
        {FLAMES.map((f, i) => (
          <svg
            key={i}
            viewBox="0 0 40 60"
            preserveAspectRatio="none"
            className={`flame flame-${i % 3}`}
            style={{ left: `${f.left}%`, width: `${f.width}%`, height: `${f.height}%`, animationDuration: `${f.seconds}s` }}
          >
            <path d="M20 0C23 14 38 24 36 42C35 54 28 60 20 60S4 54 4 42C3 30 14 28 14 16C20 22 22 26 22 30C26 20 19 12 20 0Z" fill={f.color} />
          </svg>
        ))}
      </div>
      <div className="absolute" style={region(95, 440, 275, 650)}>
        <Embers />
      </div>
      {CANDLES.map(([x, y], i) => (
        <span key={x} className="candle" style={{ ...point(x, y), animationDelay: `-${i * 0.37}s` }} />
      ))}
    </>
  )
}
