// Every sound is synthesised, so a location never ships audio files.
import type { Ears } from './air'

let ac: AudioContext | null = null
let bus: GainNode, noise: AudioBuffer
let on = true

let squash: DynamicsCompressorNode, echo: ConvolverNode
/** The background of a place has a way out of its own: `stop()` leaves it alone, the sound button does not. */
let ears: Ears & { near: GainNode; far: GainNode }
/** Whoever turned the sound off does not want it back tomorrow. */
const QUIET = 'wanderbook-quiet'
try { on = !localStorage.getItem(QUIET) } catch { /* then it starts with sound */ }
/** Everything goes through here. A new one cuts off whatever the old one had planned. */
function open(a: AudioContext) {
  bus = a.createGain()
  bus.gain.value = 0.9
  bus.connect(squash)
  bus.connect(echo)
}

function boot() {
  if (ac || typeof AudioContext === 'undefined') return ac
  ac = new AudioContext()
  squash = ac.createDynamicsCompressor()
  squash.threshold.value = -16
  squash.connect(ac.destination)
  // A little room around everything.
  echo = ac.createConvolver()
  const len = ac.sampleRate * 1.6, ir = ac.createBuffer(2, len, ac.sampleRate)
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 4 }
  echo.buffer = ir
  const wet = ac.createGain()
  wet.gain.value = 0.18
  echo.connect(wet).connect(squash)
  open(ac)
  ears = { a: ac, near: ac.createGain(), far: ac.createGain() }
  ears.near.connect(squash)
  ears.far.connect(echo)
  // The shows stand still while nobody sees the page, so the sound does too.
  document.addEventListener('visibilitychange', () => { if (document.hidden) void ac!.suspend(); else sound.wake() })
  noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate)
  const d = noise.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  return ac
}
const ready = () => (on && ac && ac.state === 'running' ? ac : null)
const midi = (n: number) => 440 * 2 ** ((n - 69) / 12)

export type Voice = 'bell' | 'wood' | 'glass' | 'brass' | 'organ'

export const sound = {
  get on() { return on },
  set on(v: boolean) {
    on = v
    if (ears) for (const g of [ears.near, ears.far]) g.gain.setTargetAtTime(v ? 1 : 0, ears.a.currentTime, 0.1)
    try { if (v) localStorage.removeItem(QUIET); else localStorage.setItem(QUIET, '1') } catch { /* it still counts for today */ }
  },
  /** For the background of a place. Nothing before the first tap, or while the sound is off. */
  get ears(): Ears | null { return ready() && ears },
  /** Browsers stay silent until the first tap. */
  wake() { if (on) void boot()?.resume() },
  /** One note. `n` is a MIDI number: 60 is middle C. */
  note(n: number, { delay = 0, dur = 0.5, vol = 0.12, voice = 'bell' as Voice } = {}) {
    const a = ready(); if (!a) return
    const t = a.currentTime + delay, f = midi(n)
    const parts: [OscillatorType, number, number][] = {
      bell: [['sine', 1, 1], ['sine', 2.76, 0.35], ['sine', 5.4, 0.12]],
      wood: [['triangle', 1, 1], ['sine', 4, 0.15]],
      glass: [['sine', 1, 0.8], ['sine', 3, 0.25]],
      brass: [['sawtooth', 1, 0.35], ['sawtooth', 1.005, 0.3]],
      organ: [['sine', 1, 0.6], ['sine', 2, 0.35], ['sine', 3, 0.15], ['sine', 0.5, 0.4]],
    }[voice] as [OscillatorType, number, number][]
    const sustained = voice === 'brass' || voice === 'organ'
    for (const [type, ratio, share] of parts) {
      const o = a.createOscillator(), g = a.createGain()
      o.type = type
      o.frequency.value = f * ratio
      g.gain.setValueAtTime(0, t)
      g.gain.linearRampToValueAtTime(vol * share, t + (sustained ? 0.04 : 0.005))
      if (sustained) g.gain.setValueAtTime(vol * share * 0.8, t + dur * 0.8)
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur * (sustained ? 1 : 1.6))
      o.connect(g).connect(bus)
      o.start(t)
      o.stop(t + dur * 1.7)
    }
  },
  /** A melody: 'midi:beats midi:beats …', with r for a rest. */
  tune(score: string, { bpm = 120, vol = 0.1, voice = 'bell' as Voice, delay = 0, faster = 0 } = {}) {
    let at = delay, beat = 60 / bpm
    for (const token of score.trim().split(/\s+/)) {
      const [n, beats = '1'] = token.split(':'), dur = +beats * beat
      if (n !== 'r') this.note(+n, { delay: at, dur, vol, voice })
      at += dur
      beat *= 1 - faster
    }
  },
  /** A sliding whistle, in hertz. */
  glide(from: number, to: number, { dur = 0.3, vol = 0.08, delay = 0, type = 'sine' as OscillatorType } = {}) {
    const a = ready(); if (!a) return
    const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain()
    o.type = type
    o.frequency.setValueAtTime(from, t)
    o.frequency.exponentialRampToValueAtTime(to, t + dur)
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(vol, t + 0.02)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    o.connect(g).connect(bus)
    o.start(t)
    o.stop(t + dur + 0.02)
  },
  /** Filtered noise: splashes, steam, wind, rain. */
  hiss({ from = 1200, to = 400, dur = 0.5, vol = 0.12, delay = 0 } = {}) {
    const a = ready(); if (!a) return
    const t = a.currentTime + delay, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain()
    s.buffer = noise
    s.loop = true
    f.type = 'bandpass'
    f.Q.value = 0.7
    f.frequency.setValueAtTime(from, t)
    f.frequency.exponentialRampToValueAtTime(to, t + dur)
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(vol, t + dur * 0.15)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    s.connect(f).connect(g).connect(bus)
    s.start(t)
    s.stop(t + dur + 0.02)
  },
  /** Silence, also for the notes that are still to come. */
  stop() {
    if (!ac) return
    const old = bus
    old.gain.setTargetAtTime(0, ac.currentTime, 0.12)
    setTimeout(() => old.disconnect(), 900)
    open(ac)
  },
  found() { this.tune('72:.5 76:.5 79:.5 84:1.5', { bpm: 260, voice: 'glass', vol: 0.09 }) },
  complete() { this.tune('67:.5 72:.5 76:.5 79:1 76:.5 79:2', { bpm: 210, voice: 'brass', vol: 0.09 }) },
}
export type Sound = typeof sound
