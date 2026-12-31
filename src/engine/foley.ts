// Noises rather than notes: something that slides, creaks, drips or rustles. Made here, like every other sound.
// Everything is handed to the browser in one go, so it costs nothing while it plays.
const { random, exp, sin, PI } = Math
export const between = (a: number, b: number) => a + random() * (b - a)

/** Second by second: [at, hertz, loudness]. In between it glides. */
export type Curve = [at: number, hz: number, vol: number][]
interface Place { /** From -1 (left) to 1 (right), or from one to the other. */ pan?: number | [number, number]; /** Seconds from now. */ at?: number }

/** Two seconds of tiny cracks, each a little burst: the stuff that paper, leaves, ice and gravel are made of. */
function cracks(a: BaseAudioContext) {
  const buffer = a.createBuffer(1, a.sampleRate * 2, a.sampleRate), d = buffer.getChannelData(0)
  for (let n = 0; n < 110; n++) {
    const from = Math.floor(random() * d.length), loud = 0.2 + 1.3 * random() ** 4, long = a.sampleRate * between(0.0006, 0.004)
    for (let i = 0; i < long * 4 && from + i < d.length; i++) d[from + i] += (random() * 2 - 1) * loud * exp(-i / long)
  }
  return buffer
}
let grit: AudioBuffer | undefined

export class Foley {
  constructor(private a: BaseAudioContext, private out: AudioNode, private noise: AudioBuffer) { grit ??= cracks(a) }

  private side(t: number, dur: number, pan: Place['pan'] = 0) {
    if (!pan) return this.out
    const p = this.a.createStereoPanner(), [l, r] = typeof pan === 'number' ? [pan, pan] : pan
    p.pan.setValueAtTime(l, t)
    if (l !== r) p.pan.linearRampToValueAtTime(r, t + dur)
    p.connect(this.out)
    return p
  }
  /** Noise that follows a curve: wind, water, cloth. With `grit` it is made of cracks, `rate` times as many: paper, leaves, gravel. */
  rush(curve: Curve, { q = 0.7, type = 'bandpass' as BiquadFilterType, grit: rough = false, rate = 1, pan, at = 0 }: Place & { q?: number; type?: BiquadFilterType; grit?: boolean; rate?: number } = {}) {
    const { a } = this, t = a.currentTime + at, dur = curve.at(-1)![0], s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain()
    s.buffer = rough ? grit! : this.noise
    s.loop = true
    s.playbackRate.value = rate
    f.type = type
    f.Q.value = q
    curve.forEach(([x, hz, vol], i) => { if (i) { f.frequency.exponentialRampToValueAtTime(hz, t + x); g.gain.linearRampToValueAtTime(vol, t + x) } else { f.frequency.setValueAtTime(hz, t); g.gain.setValueAtTime(vol, t) } })
    s.connect(f).connect(g).connect(this.side(t, dur, pan))
    s.start(t, random() * 1.5)
    s.stop(t + dur)
  }
  /** A voice that follows a curve. `band` is the hollow it comes out of, `shake` trembles so many times a second, by so many cents. */
  sing(curve: Curve, { type = 'sine' as OscillatorType, band = 0, q = 1.2, shake, pan, at = 0 }: Place & { type?: OscillatorType; band?: number; q?: number; shake?: [number, number] } = {}) {
    const { a } = this, t = a.currentTime + at, dur = curve.at(-1)![0], o = a.createOscillator(), g = a.createGain()
    o.type = type
    curve.forEach(([x, hz, vol], i) => { if (i) { o.frequency.exponentialRampToValueAtTime(hz, t + x); g.gain.linearRampToValueAtTime(vol, t + x) } else { o.frequency.setValueAtTime(hz, t); g.gain.setValueAtTime(vol, t) } })
    if (shake) { const s = a.createOscillator(), deep = a.createGain(); s.frequency.value = shake[0]; deep.gain.value = shake[1]; s.connect(deep).connect(o.detune); s.start(t); s.stop(t + dur) }
    let end: AudioNode = o
    if (band) { const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = band; f.Q.value = q; end = end.connect(f) }
    end.connect(g).connect(this.side(t, dur, pan))
    o.start(t)
    o.stop(t + dur)
  }
  /** Something struck. Every part of it is [times the pitch, loudness, seconds until it is gone]. */
  hit(hz: number, vol: number, parts: [number, number, number][], { pan, at = 0 }: Place = {}) {
    const { a } = this, t = a.currentTime + at, end = this.side(t, 0, pan)
    for (const [ratio, share, ring] of parts) {
      const o = a.createOscillator(), g = a.createGain()
      o.frequency.value = hz * ratio
      g.gain.setValueAtTime(0, t)
      g.gain.linearRampToValueAtTime(vol * share, t + 0.002)
      g.gain.exponentialRampToValueAtTime(0.0001, t + ring)
      o.connect(g).connect(end)
      o.start(t)
      o.stop(t + ring)
    }
  }
  /** Something heavy comes down or stops. */
  thud(vol: number, hz = 70, { pan, at = 0 }: Place = {}) {
    this.sing([[0, hz * 2.4, 0], [0.004, hz * 2.2, vol], [0.05, hz * 1.1, vol * 0.8], [0.3, hz * 0.8, 0]], { pan, at })
    this.rush([[0, 900, vol * 1.6], [0.07, 250, 0]], { type: 'lowpass', pan, at })
  }
  /** A click of wood, stone or a catch: short, and at its own pitch. */
  click(hz: number, vol: number, { pan, at = 0, long = 0.018 }: Place & { long?: number } = {}) { this.rush([[0, hz, vol * 3], [long, hz * 0.9, 0]], { q: 4, pan, at }) }
  /** A drop into water. The bubble it makes gets smaller, so the pitch goes up. */
  drip(hz: number, vol: number, place: Place = {}) { this.sing([[0, hz * 0.7, 0], [0.006, hz * 0.75, vol], [0.05, hz * 1.5, vol * 0.5], [0.09, hz * 1.9, 0]], place) }
  /** Wood or leather that sticks and slips, `from` times a second to `to` times. `band` is how large it is: low for a gate, high for a hinge. */
  creak(dur: number, from: number, to: number, vol: number, { band = 700, pan, at = 0 }: Place & { band?: number } = {}) {
    const steps = 9, curve = Array.from({ length: steps + 1 }, (_, i): [number, number, number] => { const k = i / steps; return [k * dur, (from + (to - from) * k) * between(0.85, 1.18), i && i < steps ? vol * between(0.45, 1) * sin(PI * k) ** 0.4 : 0] })
    for (const [ratio, share] of [[1, 3], [2.3, 1.6]]) this.sing(curve.map(([x, hz, v]) => [x, hz, v * share]), { type: 'sawtooth', band: band * ratio, q: 7, pan, at })
  }
}
