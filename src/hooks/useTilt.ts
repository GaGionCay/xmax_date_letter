import { useEffect, useRef } from 'react'

/**
 * Sets --rx / --ry (angles) and --x / --y (-1 to 1) on the element from the pointer.
 * scope "window" follows mouse or finger anywhere; "element" follows the mouse while hovering.
 * Does nothing when the visitor prefers reduced motion.
 */
export function useTilt<T extends HTMLElement>(maxDeg: number, scope: 'window' | 'element' = 'element') {
  const ref = useRef<T>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const target: HTMLElement = scope === 'window' ? document.documentElement : el
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0

    const set = (x: number, y: number) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        el.style.setProperty('--rx', `${(-y * maxDeg).toFixed(2)}deg`)
        el.style.setProperty('--ry', `${(x * maxDeg).toFixed(2)}deg`)
        el.style.setProperty('--x', x.toFixed(3))
        el.style.setProperty('--y', y.toFixed(3))
      })
    }
    const clamp = (n: number) => Math.max(-1, Math.min(1, n))
    const move = (e: PointerEvent) => {
      if ((scope === 'element' && e.pointerType !== 'mouse') || reduced.matches) return
      const box = el.getBoundingClientRect()
      const half = scope === 'window' ? [innerWidth / 2, innerHeight / 2] : [box.width / 2, box.height / 2]
      const x = clamp((e.clientX - (box.left + box.width / 2)) / half[0])
      const y = clamp((e.clientY - (box.top + box.height / 2)) / half[1])
      set(x, y)
    }
    const leave = () => set(0, 0)

    target.addEventListener('pointermove', move)
    target.addEventListener('pointerleave', leave)
    target.addEventListener('pointercancel', leave)
    return () => {
      cancelAnimationFrame(frame)
      target.removeEventListener('pointermove', move)
      target.removeEventListener('pointerleave', leave)
      target.removeEventListener('pointercancel', leave)
    }
  }, [maxDeg, scope])

  return ref
}
