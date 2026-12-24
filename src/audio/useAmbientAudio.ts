import { useCallback, useEffect, useState } from 'react'
import { createMusicPlayer, type MusicStatus } from './songPlayer'

// Kept for this tab only, so every new visit tries to play.
const PREF_KEY = 'date-invitation:music'

function savedOff() {
  try {
    return sessionStorage.getItem(PREF_KEY) === 'off'
  } catch {
    return false
  }
}

function savePref(on: boolean) {
  try {
    sessionStorage.setItem(PREF_KEY, on ? 'on' : 'off')
  } catch {
    // Without storage the choice lasts until reload.
  }
}

export function useAmbientAudio() {
  const [status, setStatus] = useState<MusicStatus>('off')
  const [settled, setSettled] = useState(false)
  const [player] = useState(() => createMusicPlayer(setStatus, () => setSettled(true)))
  const [optedOut, setOptedOut] = useState(savedOff)
  const playing = status === 'on'

  useEffect(() => () => player.dispose(), [player])

  /** Also the retry after a failure. */
  const toggle = useCallback(() => {
    savePref(!playing)
    setOptedOut(playing)
    if (playing) player.stop()
    else player.start()
  }, [playing, player])

  // Play on arrival, or on the first gesture if the browser insists, unless
  // the visitor has muted the music.
  useEffect(() => {
    if (optedOut || settled) return
    void player.startIfAllowed()
    const onGesture = (event: Event) => {
      // The music button handles itself.
      if (!(event.target as Element).closest('[data-music]')) player.startOnGesture()
    }
    const events = ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'click', 'keydown']
    events.forEach((type) => window.addEventListener(type, onGesture, { capture: true, passive: true }))
    return () => events.forEach((type) => window.removeEventListener(type, onGesture, { capture: true }))
  }, [optedOut, settled, player])

  return { playing, failed: status === 'error', toggle }
}
