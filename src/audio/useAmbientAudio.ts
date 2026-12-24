import { useCallback, useEffect, useState } from 'react'
import { createMusicPlayer, type MusicStatus } from './songPlayer'

const PREF_KEY = 'date-invitation:music'

function savedOff() {
  try {
    return localStorage.getItem(PREF_KEY) === 'off'
  } catch {
    return false
  }
}

function savePref(on: boolean) {
  try {
    localStorage.setItem(PREF_KEY, on ? 'on' : 'off')
  } catch {
    // Without storage the choice lasts until reload.
  }
}

export function useAmbientAudio() {
  const [status, setStatus] = useState<MusicStatus>('off')
  const [player] = useState(() => createMusicPlayer(setStatus))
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

  // Play on arrival, or on the first tap or key press if the browser insists,
  // unless the visitor turned the music off before.
  useEffect(() => {
    if (optedOut) return
    void player.startIfAllowed()
    const onGesture = (event: Event) => {
      // The music button handles itself.
      if (!(event.target as Element).closest('[data-music]')) player.startOnGesture()
    }
    window.addEventListener('click', onGesture, true)
    window.addEventListener('keydown', onGesture, true)
    return () => {
      window.removeEventListener('click', onGesture, true)
      window.removeEventListener('keydown', onGesture, true)
    }
  }, [optedOut, player])

  return { playing, failed: status === 'error', toggle }
}
