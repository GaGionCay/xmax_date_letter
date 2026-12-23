/** Anything with start/stop can be the background music. */
export interface AmbientEngine {
  start(): void
  stop(): void
}

const MASTER_GAIN = 0.14
const FADE_SECONDS = 1.5
const TICK_MS = 200
// Scheduled well ahead because background tabs run timers only once a second.
const LOOKAHEAD = 1.5

const BEAT_SECONDS = 60 / 72 // 72 BPM
const BEATS_PER_CHORD = 8 // two bars of four

// Levels inside the mix are relative to MASTER_GAIN.
const PAD: { freq: number; type: OscillatorType; level: number }[] = [
  { freq: 264, type: 'sine', level: 0.12 },
  { freq: 264.6, type: 'sine', level: 0.05 }, // slight detune for warmth
  { freq: 330, type: 'triangle', level: 0.04 },
  { freq: 396, type: 'sine', level: 0.07 },
  { freq: 528, type: 'sine', level: 0.17 },
]

// Holiday chords around C = 264 Hz: Cmaj7, Am7, Fmaj7, Cadd9.
const CHORDS = [
  [132, 264, 330, 396, 495],
  [110, 220, 264, 330, 396],
  [176, 220, 264, 330],
  [132, 264, 297, 330, 396],
]
const CHIMES = [1056, 1188, 1320, 1584, 1760] // C major pentatonic

const between = (min: number, max: number) => min + Math.random() * (max - min)

function noiseBuffer(ctx: AudioContext, seconds: number, brown = false) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  let last = 0
  for (let i = 0; i < data.length; i++) {
    const white = Math.random() * 2 - 1
    last = (last + 0.02 * white) / 1.02
    data[i] = brown ? last * 3.5 : white
  }
  return buffer
}

/** Untouched below 0.35, then eases towards 0.6: a safety net that never clips. */
function softClipCurve() {
  const knee = 0.35
  const ceiling = 0.6
  return Float32Array.from({ length: 2049 }, (_, i) => {
    const x = i / 1024 - 1
    const size = Math.abs(x)
    if (size <= knee) return x
    return Math.sign(x) * (knee + (ceiling - knee) * Math.tanh((size - knee) / (ceiling - knee)))
  })
}

function buildGraph(ctx: AudioContext) {
  // A wave shaper rather than a compressor, which would add its own make-up gain.
  const limiter = ctx.createWaveShaper()
  limiter.curve = softClipCurve()
  limiter.connect(ctx.destination)

  const master = ctx.createGain()
  master.gain.value = 0
  master.connect(limiter)

  const breath = ctx.createGain()
  breath.gain.value = 0.85
  breath.connect(master)

  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 900
  filter.Q.value = 0.5
  filter.connect(breath)

  /** A slow oscillator that gently moves another parameter. */
  const lfo = (rate: number, depth: number, target: AudioParam) => {
    const osc = ctx.createOscillator()
    const amount = ctx.createGain()
    osc.frequency.value = rate
    amount.gain.value = depth
    osc.connect(amount).connect(target)
    osc.start()
  }
  lfo(0.04, 350, filter.frequency) // filter sweep, 25 s per cycle
  lfo(0.1, 0.15, breath.gain) // breathing, 10 s per cycle

  for (const voice of PAD) {
    const osc = ctx.createOscillator()
    const level = ctx.createGain()
    osc.type = voice.type
    osc.frequency.value = voice.freq
    level.gain.value = voice.level
    osc.connect(level).connect(filter)
    osc.start()
  }

  // Low rumble of the fire.
  const rumble = ctx.createBufferSource()
  const rumbleFilter = ctx.createBiquadFilter()
  const rumbleLevel = ctx.createGain()
  rumble.buffer = noiseBuffer(ctx, 4, true)
  rumble.loop = true
  rumbleFilter.type = 'lowpass'
  rumbleFilter.frequency.value = 260
  rumbleLevel.gain.value = 0.05
  rumble.connect(rumbleFilter).connect(rumbleLevel).connect(master)
  rumble.start()

  const noise = noiseBuffer(ctx, 1)

  /** One decaying sine. */
  const note = (freq: number, at: number, level: number, decay: number) => {
    const osc = ctx.createOscillator()
    const env = ctx.createGain()
    osc.frequency.value = freq
    env.gain.setValueAtTime(0, at)
    env.gain.linearRampToValueAtTime(level, at + 0.015)
    env.gain.exponentialRampToValueAtTime(0.0001, at + decay)
    osc.connect(env).connect(master)
    osc.start(at)
    osc.stop(at + decay)
  }

  /** A short filtered burst of noise: a crackle, or the rattle of a bell. */
  const burst = (at: number, type: BiquadFilterType, freq: number, level: number, length: number) => {
    const source = ctx.createBufferSource()
    const band = ctx.createBiquadFilter()
    const env = ctx.createGain()
    source.buffer = noise
    band.type = type
    band.frequency.value = freq
    env.gain.setValueAtTime(level, at)
    env.gain.exponentialRampToValueAtTime(0.0001, at + length)
    source.connect(band).connect(env).connect(master)
    source.start(at, Math.random() * 0.8, length)
  }

  // The beat's thump is muffled, so it is felt more than heard.
  const drum = ctx.createBiquadFilter()
  drum.type = 'lowpass'
  drum.frequency.value = 220
  drum.connect(master)

  /** A soft heartbeat of a kick: rounded attack, falling pitch, slow release. */
  const thump = (at: number, level: number) => {
    const osc = ctx.createOscillator()
    const env = ctx.createGain()
    // Starts high enough for phone speakers to carry some of it.
    osc.frequency.setValueAtTime(140, at)
    osc.frequency.exponentialRampToValueAtTime(62, at + 0.18)
    env.gain.setValueAtTime(0, at)
    env.gain.linearRampToValueAtTime(level, at + 0.04)
    env.gain.exponentialRampToValueAtTime(0.0001, at + 0.55)
    osc.connect(env).connect(drum)
    osc.start(at)
    osc.stop(at + 0.6)
  }

  /** A warm chord that swells in and ebbs away over its two bars. */
  const swell = (notes: number[], at: number, length: number) =>
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const env = ctx.createGain()
      osc.type = i === 0 ? 'sine' : 'triangle'
      osc.frequency.value = freq
      const start = at + i * 0.07 // gently rolled
      env.gain.setValueAtTime(0, start)
      env.gain.linearRampToValueAtTime(0.055, start + 1.4)
      env.gain.linearRampToValueAtTime(0.035, at + length * 0.7)
      env.gain.linearRampToValueAtTime(0, at + length + 0.6)
      osc.connect(env).connect(filter)
      osc.start(start)
      osc.stop(at + length + 0.7)
    })

  /** Two light shakes of a bell strap. */
  const sleighBells = (at: number) => {
    for (const offset of [0, BEAT_SECONDS / 2]) {
      burst(at + offset, 'highpass', 6500, 0.05, 0.14)
      for (const freq of [2637, 3322, 3951]) note(freq * between(0.995, 1.005), at + offset, 0.012, 0.22)
    }
  }

  return { ctx, master, note, burst, thump, swell, sleighBells }
}

/** Pass `context` to share an AudioContext that a tap has already unlocked. */
export function createLoveSynth(context = () => new AudioContext()): AmbientEngine & { dispose(): void } {
  let graph: ReturnType<typeof buildGraph> | null = null
  let suspendTimer: ReturnType<typeof setTimeout> | undefined
  let ticker: ReturnType<typeof setInterval> | undefined
  // The current ramp is tracked here so a fade can be reversed midway without a click.
  let ramp = { from: 0, to: 0, start: 0 }
  let next = { beat: 0, count: 0, crackle: 0 }

  function schedule() {
    if (!graph) return
    const horizon = graph.ctx.currentTime + LOOKAHEAD
    // Everything musical hangs off one beat clock, so it stays in time.
    while (next.beat < horizon) {
      const at = next.beat
      const beat = next.count % 4
      const bar = Math.floor(next.count / 4)
      if (next.count % BEATS_PER_CHORD === 0) {
        const chord = CHORDS[(next.count / BEATS_PER_CHORD) % CHORDS.length]
        graph.swell(chord, at, BEATS_PER_CHORD * BEAT_SECONDS)
      }
      if (beat === 0) graph.thump(at, 0.55)
      if (beat === 2) graph.thump(at, 0.34)
      if (beat === 3 && bar % 2 === 1) graph.sleighBells(at)
      // Now and then a single chime on an off beat.
      if (beat % 2 === 1 && Math.random() < 0.3) {
        graph.note(CHIMES[Math.floor(Math.random() * CHIMES.length)], at, 0.035, 2.5)
      }
      next.beat += BEAT_SECONDS
      next.count++
    }
    while (next.crackle < horizon) {
      graph.burst(next.crackle, 'bandpass', between(900, 4200), between(0.04, 0.22), between(0.008, 0.03))
      next.crackle += between(0.08, 0.6)
    }
  }

  function fadeTo(target: number) {
    if (!graph) return
    const { ctx, master } = graph
    const now = ctx.currentTime
    const progress = Math.min(1, Math.max(0, (now - ramp.start) / FADE_SECONDS))
    const current = ramp.from + (ramp.to - ramp.from) * progress
    ramp = { from: current, to: target, start: now }
    master.gain.cancelScheduledValues(now)
    master.gain.setValueAtTime(current, now)
    master.gain.linearRampToValueAtTime(target, now + FADE_SECONDS)
  }

  function halt() {
    clearInterval(ticker)
    ticker = undefined
    clearTimeout(suspendTimer)
  }

  return {
    /** Call from a click or tap, or the browser will keep the audio blocked. */
    start() {
      clearTimeout(suspendTimer)
      graph ??= buildGraph(context())
      void graph.ctx.resume().catch(() => {})
      fadeTo(MASTER_GAIN)
      if (ticker === undefined) {
        const now = graph.ctx.currentTime + 0.1
        next = { beat: now, count: 0, crackle: now }
        schedule()
        ticker = setInterval(schedule, TICK_MS)
      }
    },
    stop() {
      if (!graph) return
      const { ctx } = graph
      fadeTo(0)
      clearTimeout(suspendTimer)
      suspendTimer = setTimeout(() => {
        halt()
        void ctx.suspend()
      }, (FADE_SECONDS + 0.1) * 1000)
    },
    dispose() {
      halt()
      void graph?.ctx.close()
      graph = null
      ramp = { from: 0, to: 0, start: 0 }
    },
  }
}
