import { createLoveSynth, type AmbientEngine } from './loveSynth'

// The file lives in public/audio/. Encoding covers its spaces, emojis and accents.
const SONG_FILE =
  'Cozy Christmas Bookstore Café 🎄 1 Hour Holiday Jazz 🎁 Fireplace Ambience _ Study Music _ Work Aid.mp4'
const SONG_URL = `${import.meta.env.BASE_URL}audio/${encodeURIComponent(SONG_FILE)}`

const SONG_VOLUME = 0.35
const FADE_SECONDS = 1.5
const STEP_MS = 50

/** False on iOS, where only the hardware buttons change an element's volume. */
function volumeIsAdjustable() {
  const probe = new Audio()
  probe.volume = 0.5
  return probe.volume === 0.5
}

/**
 * Plays the song, or the built-in synth if the file can't be loaded or played.
 * Nothing is downloaded until the first start().
 */
export function createMusicPlayer(): AmbientEngine & { dispose(): void } {
  let ctx: AudioContext | undefined
  let audio: HTMLAudioElement | undefined
  let gain: GainNode | undefined // only where the element's own volume is fixed
  let fader: ReturnType<typeof setInterval> | undefined
  let pauseTimer: ReturnType<typeof setTimeout> | undefined
  let wanted = false
  let failed = false

  const context = () => (ctx ??= new AudioContext())
  const synth = createLoveSynth(context)

  /** Moves from the current level to `target`, so a fade can be reversed midway. */
  function fadeTo(target: number) {
    clearInterval(fader)
    if (gain && ctx) {
      const now = ctx.currentTime
      const current = gain.gain.value
      gain.gain.cancelScheduledValues(now)
      gain.gain.setValueAtTime(current, now)
      gain.gain.linearRampToValueAtTime(target, now + FADE_SECONDS)
    } else if (audio) {
      const element = audio
      const from = element.volume
      const began = performance.now()
      fader = setInterval(() => {
        const progress = Math.min(1, (performance.now() - began) / (FADE_SECONDS * 1000))
        element.volume = from + (target - from) * progress
        if (progress === 1) clearInterval(fader)
      }, STEP_MS)
    }
  }

  function useSynth() {
    if (failed) return
    failed = true
    clearInterval(fader)
    audio?.pause()
    if (wanted) synth.start()
  }

  function load() {
    const element = new Audio()
    // Not "none": some WebKit builds then stay stuck when resumed after a pause.
    // Nothing downloads early anyway, as the element is only made on the first tap.
    element.preload = 'auto'
    element.loop = true
    element.src = SONG_URL
    element.addEventListener('error', useSynth)
    // Fade in once sound is really coming, however long the download took.
    element.addEventListener('playing', () => {
      if (wanted) fadeTo(SONG_VOLUME)
    })
    if (volumeIsAdjustable()) {
      element.volume = 0
    } else {
      gain = context().createGain()
      gain.gain.value = 0
      context().createMediaElementSource(element).connect(gain).connect(context().destination)
    }
    return element
  }

  return {
    /** Call from a click or tap, or the browser will keep the audio blocked. */
    start() {
      wanted = true
      clearTimeout(pauseTimer)
      // Unlocked inside the tap, so the synth can still start later as a fallback.
      void context().resume().catch(() => {})
      if (failed) return synth.start()
      try {
        audio ??= load()
        if (!audio.paused) return fadeTo(SONG_VOLUME)
        audio.play().catch((error: unknown) => {
          // AbortError only means it was paused again before it had loaded.
          if (!(error instanceof DOMException && error.name === 'AbortError')) useSynth()
        })
      } catch {
        useSynth()
      }
    },
    stop() {
      wanted = false
      if (failed) return synth.stop()
      fadeTo(0)
      clearTimeout(pauseTimer)
      pauseTimer = setTimeout(() => {
        audio?.pause()
        void ctx?.suspend()
      }, (FADE_SECONDS + 0.1) * 1000)
    },
    dispose() {
      wanted = false
      clearInterval(fader)
      clearTimeout(pauseTimer)
      audio?.pause()
      synth.dispose() // closes the shared context if the synth ever ran
      if (ctx && ctx.state !== 'closed') void ctx.close().catch(() => {})
      ctx = audio = gain = undefined
    },
  }
}
