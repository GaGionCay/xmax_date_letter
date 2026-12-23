import { useState, type CSSProperties } from 'react'
import { useTilt } from '../hooks/useTilt'

interface Props {
  src: string
  alt: string
  caption: string
  /** Resting rotation; the photo straightens on hover, focus or tap. */
  restDeg: number
  /** Held by a paper clip, otherwise decorated with a pine sprig. */
  clip: boolean
}

export default function Polaroid({ src, alt, caption, restDeg, clip }: Props) {
  const [lifted, setLifted] = useState(false)
  const ref = useTilt<HTMLButtonElement>(12)

  return (
    <button
      ref={ref}
      type="button"
      aria-pressed={lifted}
      onClick={() => setLifted((v) => !v)}
      onBlur={() => setLifted(false)}
      className={`polaroid-button block w-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rose ${lifted ? 'is-lifted' : ''}`}
    >
      <span className="polaroid relative block bg-white p-2 pb-1 shadow-lg" style={{ '--rest': `${restDeg}deg` } as CSSProperties}>
        {clip ? (
          <svg aria-hidden="true" viewBox="0 0 20 48" className="absolute -top-4 left-4 h-11 w-5 -rotate-6" fill="none" stroke="#b8862f" strokeWidth="2.5" strokeLinecap="round">
            <path d="M5 16v22a5 5 0 0 0 10 0V10a7 7 0 0 0-14 0v26" />
          </svg>
        ) : (
          <svg aria-hidden="true" viewBox="0 0 60 40" className="absolute -top-4 -right-3 h-10 w-15">
            <path d="M4 34Q28 20 56 8" stroke="#5b3418" strokeWidth="2" fill="none" />
            <path d="M14 29l-4-14M20 25l10 12M24 23l-3-16M32 19l11 11M36 17l-1-14M45 13l9 8M46 12l2-10M15 28L6 39" stroke="#1f5b3c" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="30" cy="22" r="4" fill="#c0223b" /><circle cx="37" cy="23" r="3.5" fill="#9b1c31" />
          </svg>
        )}
        <img src={src} alt={alt} className="aspect-square w-full object-cover" />
        <span className="block py-1 font-script text-xl">{caption}</span>
      </span>
    </button>
  )
}
