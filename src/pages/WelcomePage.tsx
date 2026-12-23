import { useEffect, useState } from 'react'
import EnvelopeCard from '../components/EnvelopeCard'
import HollyCorners from '../components/HollyCorners'
import { welcomeCopy } from '../data/dateOptions'

interface Props {
  onOpen: () => void
  onOpened: () => void
}

export default function WelcomePage({ onOpen, onOpened }: Props) {
  const [opening, setOpening] = useState(false)
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    if (!opening) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const fade = setTimeout(() => setLeaving(true), reduced ? 0 : 2100)
    const done = setTimeout(onOpened, reduced ? 500 : 2600)
    return () => {
      clearTimeout(fade)
      clearTimeout(done)
    }
  }, [opening, onOpened])

  return (
    <main
      className={`flex min-h-dvh items-center justify-center overflow-x-clip px-4 py-14 short:pb-3 text-center transition-opacity duration-500 ${
        leaving ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div className="welcome-card relative w-full max-w-md rounded-[2rem] border-2 border-gold px-5 py-7 short:py-5 sm:px-8">
        <HollyCorners />
        <p className="font-script text-2xl text-rose">{welcomeCopy.eyebrow}</p>
        <h1 tabIndex={-1} className="mt-2 font-display text-3xl text-rose-deep outline-none sm:text-4xl">
          {welcomeCopy.headline}
        </h1>

        {/* Top padding leaves room for the flap and letter to rise. */}
        <div className="mx-auto w-full max-w-64 pt-32 short:max-w-56 short:pt-28 sm:max-w-72 sm:pt-36">
          <EnvelopeCard open={opening} />
        </div>

        <p className="mt-7 font-display italic short:mt-4">{welcomeCopy.subtitle}</p>
        <button
          type="button"
          className="btn-primary mt-4 short:mt-3"
          disabled={opening}
          onClick={() => {
            onOpen() // must run inside the click so the browser allows audio
            setOpening(true)
          }}
        >
          {welcomeCopy.button}
        </button>
      </div>
    </main>
  )
}
