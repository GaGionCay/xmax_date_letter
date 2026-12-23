import { useCallback, useEffect, useState } from 'react'
import { createMusicPlayer } from './songPlayer'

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
  const [player] = useState(createMusicPlayer)
  const [playing, setPlaying] = useState(false)
  const [optedOut, setOptedOut] = useState(savedOff)

  useEffect(() => () => player.dispose(), [player])

  const play = useCallback(() => {
    try {
      player.start()
      setPlaying(true)
    } catch {
      setPlaying(false) // Web Audio is unavailable; the app carries on silently.
    }
  }, [player])

  const toggle = useCallback(() => {
    savePref(!playing)
    setOptedOut(playing)
    if (playing) {
      player.stop()
      setPlaying(false)
    } else {
      play()
    }
  }, [playing, play, player])

  /** Starts the music unless the visitor has turned it off before. */
  const autoStart = useCallback(() => {
    if (!optedOut) play()
  }, [optedOut, play])

  return { playing, toggle, autoStart }
}
