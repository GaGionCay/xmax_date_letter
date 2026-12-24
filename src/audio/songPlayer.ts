// The only background music. The file lives in public/audio/; encoding the name
// (one path segment) covers its spaces, emojis and accents.
const SONG_FILE =
  'Cozy Christmas Bookstore Café 🎄 1 Hour Holiday Jazz 🎁 Fireplace Ambience _ Study Music _ Work Aid.mp4'
const SONG_URL = `${import.meta.env.BASE_URL}audio/${encodeURIComponent(SONG_FILE)}`

/** Gain over the file's own level. The limiter below keeps the peaks from clipping. */
const BOOST = 1.8
const FADE_SECONDS = 1.5

export type MusicStatus = 'off' | 'on' | 'error'

/**
 * Plays the song, looped: element → gain (fade and boost) → limiter → speakers.
 * The gain node also makes fades work on iOS, which ignores an element's volume.
 * Nothing is created or downloaded until a start method is called.
 */
export function createMusicPlayer(
  onStatus: (status: MusicStatus) => void,
  onSettled: () => void, // auto-starting is over
) {
  let ctx: AudioContext | undefined
  let audio: HTMLAudioElement | undefined
  let gain: GainNode | undefined
  let pauseTimer: ReturnType<typeof setTimeout> | undefined
  let wanted = false
  let settled = false // it has played, or the visitor has chosen: stop auto-starting

  /** Moves from the current level to `target`, so a fade can be reversed midway. */
  function fadeTo(target: number) {
    if (!ctx || !gain) return
    const now = ctx.currentTime
    const current = gain.gain.value
    gain.gain.cancelScheduledValues(now)
    gain.gain.setValueAtTime(current, now)
    gain.gain.linearRampToValueAtTime(target, now + FADE_SECONDS)
  }

  function settle() {
    settled = true
    onSettled()
  }

  function fail(reason: unknown) {
    if (!wanted) return
    console.warn('Music failed:', reason, SONG_URL)
    wanted = false
    audio?.pause()
    onStatus('error')
  }

  function load(context: AudioContext) {
    const element = new Audio()
    // Not "none": some WebKit builds then stay stuck when resumed after a pause.
    element.preload = 'metadata'
    element.loop = true
    element.src = SONG_URL

    const fadeGain = context.createGain()
    fadeGain.gain.value = 0
    const limiter = context.createDynamicsCompressor()
    limiter.threshold.value = -6
    limiter.knee.value = 6
    limiter.ratio.value = 20
    limiter.attack.value = 0.003
    limiter.release.value = 0.25
    context.createMediaElementSource(element).connect(fadeGain).connect(limiter).connect(context.destination)
    gain = fadeGain

    element.addEventListener('error', () => fail(element.error?.message || element.error?.code))
    // Fade in once sound is really coming, however long the download took.
    element.addEventListener('playing', () => {
      settle()
      if (wanted) fadeTo(BOOST)
    })
    // Paused from outside the app (media keys, unplugged headphones, a call).
    element.addEventListener('pause', () => {
      if (!wanted || element.error) return
      wanted = false
      fadeGain.gain.cancelScheduledValues(0)
      fadeGain.gain.value = 0
      onStatus('off')
    })
    return element
  }

  /** The browser wants a tap first: not a failure, so no retry message. */
  function blocked() {
    wanted = false
    onStatus('off')
  }

  const player = {
    /** Call from a click or tap, or the browser will keep the audio blocked. */
    start() {
      wanted = true
      clearTimeout(pauseTimer)
      onStatus('on')
      try {
        ctx ??= new AudioContext()
        void ctx.resume().catch(() => {})
        audio ??= load(ctx)
        if (audio.error) audio.load() // retry after a failed download
        if (!audio.paused) return fadeTo(BOOST)
        audio.play().catch((error: unknown) => {
          // AbortError only means it was paused again before it had loaded.
          const name = error instanceof DOMException ? error.name : ''
          if (name === 'NotAllowedError') blocked()
          else if (name !== 'AbortError') fail(error)
        })
      } catch (error) {
        fail(error)
      }
    },
    /** Starts on page load where the browser allows sound before any tap. */
    async startIfAllowed() {
      if (settled) return
      const context = (ctx ??= new AudioContext())
      // While sound is blocked, resume() never settles, so don't wait on it for long.
      await Promise.race([context.resume().catch(() => {}), new Promise((done) => setTimeout(done, 300))])
      if (context === ctx && context.state === 'running' && !settled) player.start()
    },
    /** For any tap or key press: starts the music if it has not played yet. */
    startOnGesture() {
      // A finger touching down (or a scroll) doesn't unlock sound; lifting it does.
      if (navigator.userActivation?.isActive === false) return
      if (!settled && !audio?.error) player.start()
    },
    stop() {
      settle()
      wanted = false
      onStatus('off')
      fadeTo(0)
      clearTimeout(pauseTimer)
      pauseTimer = setTimeout(() => {
        audio?.pause()
        void ctx?.suspend()
      }, (FADE_SECONDS + 0.1) * 1000)
    },
    dispose() {
      wanted = settled = false
      clearTimeout(pauseTimer)
      audio?.pause()
      if (ctx && ctx.state !== 'closed') void ctx.close().catch(() => {})
      ctx = audio = gain = undefined
    },
  }

  return player
}
