import { point } from './geometry'

const COLORS = ['255 214 120', '255 170 60', '255 110 90']

/** Soft pulses sitting on the bulbs in the picture. */
export default function Lights({ positions, amberOnly = false }: { positions: [number, number][]; amberOnly?: boolean }) {
  return positions.map(([x, y], i) => (
    <span
      key={`${x}-${y}`}
      className="fairy"
      style={{
        ...point(x, y),
        background: `radial-gradient(closest-side, rgb(255 250 225 / 0.95), rgb(${COLORS[i % (amberOnly ? 2 : 3)]} / 0.6) 40%, transparent)`,
        // Uneven periods and offsets so the twinkle never looks in step.
        animationDuration: `${1.6 + ((i * 7) % 11) / 5}s`,
        animationDelay: `-${(i * 1.37) % 3}s`,
      }}
    />
  ))
}
