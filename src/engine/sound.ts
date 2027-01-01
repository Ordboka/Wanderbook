// Every sound is synthesised, so a location never ships audio files.
import { Foley } from './foley'
import { instruments, type Instrument } from './instruments'

let ac: AudioContext | null = null
let bus: GainNode, noise: AudioBuffer
let on = true
/** Whoever turned the sound off does not want it back tomorrow. */
const QUIET = 'wanderbook-quiet'
try { on = !localStorage.getItem(QUIET) } catch { /* then it starts with sound */ }

let squash: DynamicsCompressorNode, echo: ConvolverNode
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
  // The page stands still while nobody sees it, so the sound does too.
  document.addEventListener('visibilitychange', () => { if (document.hidden) void ac!.suspend(); else sound.wake() })
  noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate)
  const d = noise.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  return ac
}
function position(context: AudioContext, gain: GainNode, pan: number) {
  if (!pan || !context.createStereoPanner) { gain.connect(bus); return }
  const stereo = context.createStereoPanner()
  stereo.pan.value = Math.max(-1, Math.min(1, pan))
  gain.connect(stereo).connect(bus)
}
const ready = () => (on && ac && ac.state === 'running' ? ac : null)
const midi = (n: number) => 440 * 2 ** ((n - 69) / 12)

export type Voice = 'bell' | 'wood' | 'glass' | 'brass' | 'organ'
/** An instrument, described. Every wave is [shape, how many times the pitch, loudness, seconds until it has died away]; one without an end lasts as long as the note. */
export interface Tone {
  waves: [type: OscillatorType, ratio: number, share: number, ring?: number][]
  /** Seconds until a bow or a breath is at full strength. */
  bow?: number
  /** Seconds that a note without an end takes to go away. */
  tail?: number
  /** Vibrato: times a second, and how many cents. */
  shake?: [hz: number, cents: number]
  /** A filter over it all. At 0 hertz it follows the melody. */
  tone?: [BiquadFilterType, hz: number, q: number]
  /** The tap at the start: hertz, loudness, seconds. */
  knock?: [hz: number, vol: number, dur: number]
  breath?: number
  /** It slides up from this part of the pitch, in so many seconds. */
  bend?: [from: number, dur: number]
  /** Struck twice, so many seconds apart. */
  again?: number
  /** All waves stay at this MIDI number, and only the filter plays the melody. */
  drone?: number
  vol: number
}

export const sound = {
  get on() { return on },
  set on(v: boolean) {
    on = v
    if (!v) sound.stop()
    try { if (v) localStorage.removeItem(QUIET); else localStorage.setItem(QUIET, '1') } catch { /* it still counts for today */ }
  },
  /** For noises rather than notes. Nothing before the first tap, or while the sound is off. */
  foley(loud = 1) {
    const a = ready(); if (!a) return null
    const out = a.createGain()
    out.gain.value = loud
    out.connect(bus)
    return new Foley(a, out, noise)
  },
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
  glide(from: number, to: number, { pan = 0, dur = 0.3, vol = 0.08, delay = 0, type = 'sine' as OscillatorType } = {}) {
    const a = ready(); if (!a) return
    const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain()
    o.type = type
    o.frequency.setValueAtTime(from, t)
    o.frequency.exponentialRampToValueAtTime(to, t + dur)
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(vol, t + 0.02)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    o.connect(g)
    position(a, g, pan)
    o.start(t)
    o.stop(t + dur + 0.02)
  },
  /** Filtered noise: splashes, steam, wind, rain. */
  hiss({ pan = 0, from = 1200, to = 400, dur = 0.5, vol = 0.12, delay = 0 } = {}) {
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
    s.connect(f).connect(g)
    position(a, g, pan)
    s.start(t)
    s.stop(t + dur + 0.02)
  },
  /** For a place with instruments of its own: the audio to build them from, where to plug them in, and two seconds of noise. */
  patch(play: (a: BaseAudioContext, out: AudioNode, noise: AudioBuffer) => void) { const a = ready(); if (a) play(a, bus, noise) },
  /** Silence, also for the notes that are still to come. */
  stop() {
    if (!ac) return
    const old = bus
    old.gain.setTargetAtTime(0, ac.currentTime, 0.12)
    setTimeout(() => old.disconnect(), 900)
    open(ac)
  },
  /** One note on an instrument from engine/instruments.ts. */
  pluck(n: number, tone: Tone, { delay = 0, dur = 0.3, vol = 0.09 } = {}) {
    const a = ready(); if (!a) return
    const f = midi(n), base = midi(tone.drone ?? n)
    for (const t of [a.currentTime + delay, ...(tone.again ? [a.currentTime + delay + tone.again] : [])]) {
      let into: AudioNode = bus
      if (tone.tone) { const [type, hz, q] = tone.tone, filter = a.createBiquadFilter(); Object.assign(filter, { type }); filter.frequency.value = hz || f; filter.Q.value = q; filter.connect(bus); into = filter }
      let wobble: GainNode | undefined
      const longest = Math.max(dur + (tone.tail ?? 0.1), ...tone.waves.map((w) => w[3] ?? 0)) + 0.05
      if (tone.shake) {
        const lfo = a.createOscillator()
        wobble = a.createGain()
        lfo.frequency.value = tone.shake[0]
        wobble.gain.setValueAtTime(0, t)
        wobble.gain.linearRampToValueAtTime(tone.shake[1], t + Math.max(0.2, dur * 0.6))
        lfo.connect(wobble)
        lfo.start(t)
        lfo.stop(t + longest)
      }
      for (const [type, ratio, share, ring] of tone.waves) {
        const o = a.createOscillator(), g = a.createGain(), up = tone.bow ?? 0.004, loud = vol * tone.vol * share
        o.type = type
        o.frequency.setValueAtTime(base * ratio * (tone.bend?.[0] ?? 1), t)
        if (tone.bend) o.frequency.exponentialRampToValueAtTime(base * ratio, t + tone.bend[1])
        wobble?.connect(o.detune)
        g.gain.setValueAtTime(0, t)
        g.gain.linearRampToValueAtTime(loud, t + up)
        if (!ring) g.gain.setValueAtTime(loud, t + Math.max(up, dur))
        const end = ring ? t + up + ring : t + Math.max(up, dur) + (tone.tail ?? 0.1)
        g.gain.exponentialRampToValueAtTime(0.0001, end)
        o.connect(g).connect(into)
        o.start(t)
        o.stop(end + 0.02)
      }
      const wait = t - a.currentTime
      if (tone.knock) { const [hz, loud, long] = tone.knock; this.hiss({ from: hz, to: hz * 0.7, dur: long, vol: vol * loud * 4, delay: wait }) }
      if (tone.breath) this.hiss({ from: f * 2, to: f * 2.2, dur: dur + 0.08, vol: vol * tone.breath, delay: wait })
    }
  },
  /** The tune of a find, on the instrument of the place. */
  found(on?: Instrument) {
    if (!on) return this.tune('72:.5 76:.5 79:.5 84:1.5', { bpm: 260, voice: 'glass', vol: 0.09 })
    const { pace = 1, down = 0, ...tone } = instruments[on], step = 0.115 * pace
    ;[72, 76, 79, 84].forEach((n, i) => this.pluck(n - 12 * down, tone, { delay: i * step, dur: i === 3 ? step * 3 : step * 0.95 }))
  },
  complete() { this.tune('67:.5 72:.5 76:.5 79:1 76:.5 79:2', { bpm: 210, voice: 'brass', vol: 0.09 }) },
}
export type Sound = typeof sound
