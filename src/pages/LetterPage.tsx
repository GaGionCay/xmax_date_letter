import HollyCorners from '../components/HollyCorners'
import Polaroid from '../components/Polaroid'
import { letterCopy, memories } from '../data/dateOptions'

interface Props {
  onContinue: () => void
}

const delay = (index: number) => ({ animationDelay: `${0.15 + index * 0.3}s` })

export default function LetterPage({ onContinue }: Props) {
  const afterLines = letterCopy.lines.length + 1
  const tilts = [-5, 4, -3]

  return (
    <main className="mx-auto max-w-2xl px-5 pt-20 pb-16 text-center">
      <div className="paper-stack">
      <HollyCorners />
      <article className="parchment rounded-md border border-gold/60 px-6 py-10 shadow-[inset_0_0_50px_rgb(122_79_14/0.3),0_18px_40px_rgb(0_0_0/0.45)] sm:px-12">
        <h1 tabIndex={-1} className="animate-rise gold-ink text-left font-script text-4xl outline-none" style={delay(0)}>
          {letterCopy.greeting}
        </h1>
        <div className="mt-6 space-y-3 text-left font-display text-xl leading-relaxed sm:text-2xl">
          {letterCopy.lines.map((line, i) => (
            <p key={line} className="animate-rise" style={delay(i + 1)}>
              {line}
            </p>
          ))}
        </div>
        <p className="mt-6 animate-rise gold-ink text-right font-script text-3xl" style={delay(afterLines)}>
          {letterCopy.signOff}
        </p>
      </article>
      </div>

      <ul className="mt-10 flex flex-wrap justify-center gap-4">
        {memories.map((memory, i) => (
          <li key={memory.caption} className="w-36 animate-rise sm:w-44" style={delay(afterLines + 1 + i * 0.5)}>
            <Polaroid {...memory} restDeg={tilts[i % tilts.length]} clip={i % 2 === 0} />
          </li>
        ))}
      </ul>

      <div className="animate-rise" style={delay(afterLines + 2)}>
        <p className="text-glow mt-10 font-display text-lg text-cream italic">{letterCopy.invitation}</p>
        <button type="button" className="btn-primary mt-5" onClick={onContinue}>
          {letterCopy.button}
        </button>
      </div>
    </main>
  )
}
