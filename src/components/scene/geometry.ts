import type { CSSProperties } from 'react'

/** Size of christmas-cabin.jpg. Every scene coordinate is a pixel in that picture. */
export const IMAGE = { width: 1344, height: 756 }

const pct = (value: number, total: number) => `${(value / total) * 100}%`

/** CSS box for the region (x1, y1)–(x2, y2) of the picture. */
export function region(x1: number, y1: number, x2: number, y2: number): CSSProperties {
  return {
    left: pct(x1, IMAGE.width),
    top: pct(y1, IMAGE.height),
    width: pct(x2 - x1, IMAGE.width),
    height: pct(y2 - y1, IMAGE.height),
  }
}

export function point(x: number, y: number): CSSProperties {
  return { left: pct(x, IMAGE.width), top: pct(y, IMAGE.height) }
}
