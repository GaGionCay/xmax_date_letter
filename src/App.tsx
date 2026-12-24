import { useCallback, useEffect, useRef, useState } from 'react'
import { useAmbientAudio } from './audio/useAmbientAudio'
import DevControls from './components/DevControls'
import CabinScene from './components/scene/CabinScene'
import MusicToggle from './components/MusicToggle'
import ConfirmationPage from './pages/ConfirmationPage'
import DateOptionsPage from './pages/DateOptionsPage'
import LetterPage from './pages/LetterPage'
import WelcomePage from './pages/WelcomePage'
import type { Selections, Step } from './types/invite'
import { loadState, saveState } from './utils/selections'

const PREVIOUS: Partial<Record<Step, Step>> = { letter: 'welcome', options: 'letter', confirmation: 'options' }

export default function App() {
  const [state, setState] = useState(loadState)
  const { step, selections } = state
  const previousStep = useRef(step)
  const music = useAmbientAudio()

  useEffect(() => saveState(state), [state])

  // On page change, start at the top and move focus to the new heading.
  useEffect(() => {
    if (previousStep.current === step) return
    previousStep.current = step
    window.scrollTo({ top: 0, behavior: 'instant' })
    document.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true })
  }, [step])

  const goTo = useCallback((next: Step) => setState((s) => ({ ...s, step: next })), [])
  const openLetter = useCallback(() => goTo('letter'), [goTo])
  const update = (patch: Partial<Selections>) =>
    setState((s) => ({ ...s, submitted: false, selections: { ...s.selections, ...patch } }))

  return (
    <>
      <MusicToggle playing={music.playing} failed={music.failed} onToggle={music.toggle} />
      <CabinScene step={step} />
      {/* Its own layer above the scene, so the background can never cover a page. */}
      <div key={step} className="relative z-10 animate-fade">
        {step === 'welcome' && <WelcomePage onOpen={music.autoStart} onOpened={openLetter} />}
        {step === 'letter' && <LetterPage onContinue={() => goTo('options')} />}
        {step === 'options' && (
          <DateOptionsPage selections={selections} onChange={update} onConfirm={() => setState((s) => ({ ...s, step: 'confirmation', submitted: true }))} />
        )}
        {step === 'confirmation' && <ConfirmationPage selections={selections} onEdit={() => goTo('options')} />}
      </div>
      {import.meta.env.DEV && (
        <DevControls onBack={PREVIOUS[step] && (() => goTo(PREVIOUS[step]!))} />
      )}
    </>
  )
}
