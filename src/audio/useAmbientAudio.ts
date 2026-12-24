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

  /** Starts the music unless the visitor has turned it off before. */
  const autoStart = useCallback(() => {
    if (!optedOut) player.start()
  }, [optedOut, player])

  return { playing, failed: status === 'error', toggle, autoStart }
}
