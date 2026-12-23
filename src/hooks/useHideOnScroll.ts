import { useEffect, useState } from 'react'

/**
 * True while the visitor is scrolling down, so floating buttons can get out of
 * the way of what is being read. Scrolling up, or being at the top, brings them back.
 */
export function useHideOnScroll() {
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      if (y < 24) setHidden(false)
      else if (Math.abs(y - last) > 6) setHidden(y > last)
      else return
      last = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return hidden
}
