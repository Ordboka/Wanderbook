// What a place sounds like when nothing happens. Made here, like every other sound.
// Two kinds, listed in a scene next to its `view`:
//   air: ['waves', 'gulls', 'wind']      belongs to a kind of ground, and is heard where that is: waves by the sea, birds in the woods
//   nearby: { pitch: 'football' }        comes from a sight or a secret, and is heard when you zoom in on it
import type { Around, Habitat } from './ground'

/** Where the sounds go: straight to the ear, and into the room around it. */
export interface Ears { a: BaseAudioContext; near: AudioNode; far: AudioNode }
/** Noise that never stops. `sway` is how far its strength and its pitch wander (0 to 1), and over how many seconds. */
interface Bed { type: BiquadFilterType; hz: number; q?: number; vol: number; sway?: [strength: number, pitch: number, seconds: number] }
/** Something that is heard now and then: at `t`, with so many seconds of silence before the next one. */
interface Call { every: [number, number]; when?: 'day' | 'night'; play(p: Player, t: number): void }
interface Recipe { /** Times this, so that all of them are about as loud. Measured, not guessed. */ loud?: number; beds?: Bed[]; calls?: Call[] }
/** What belongs to a kind of ground says which, and how much of the picture has to be that to hear it in full. */
interface Wild extends Recipe { where: Habitat; full?: number }

const between = (a: number, b: number) => a + Math.random() * (b - a)
const pick = <X>(list: X[]) => list[Math.floor(Math.random() * list.length)]
/** Hertz at each second: [0, 600], [0.1, 900]. */
type Curve = [at: number, hz: number][]

/** One call, somewhere to the left or the right. */
class Player {
  private out: StereoPannerNode
  constructor(private a: BaseAudioContext, private noise: AudioBuffer, near: AudioNode, far: AudioNode, private pan = between(-0.7, 0.7)) {
    this.out = a.createStereoPanner()
    this.out.pan.value = this.pan
    this.out.connect(near)
    this.out.connect(far)
  }
  /** Moves from one side to the other. */
  cross(t: number, dur: number) { this.out.pan.setValueAtTime(this.pan, t); this.out.pan.linearRampToValueAtTime(-this.pan, t + dur) }
  private swell(t: number, dur: number, vol: number, rise: number) {
    const g = this.a.createGain()
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(vol, t + rise)
    g.gain.setValueAtTime(vol, Math.max(t + rise, t + dur * 0.6))
    g.gain.linearRampToValueAtTime(0, t + dur)
    return g
  }
  /** A voice that follows a curve. `band` is where its throat is loudest, `shake` how often a second it trembles. */
  sing(t: number, curve: Curve, vol: number, { type = 'sine' as OscillatorType, band = 0, shake = 0, rise = 0.02, tail = 0.05 } = {}) {
    const { a } = this, o = a.createOscillator(), dur = curve.at(-1)![0] + tail, g = this.swell(t, dur, vol, rise)
    o.type = type
    curve.forEach(([at, hz], i) => i ? o.frequency.exponentialRampToValueAtTime(hz, t + at) : o.frequency.setValueAtTime(hz, t))
    let end: AudioNode = o
    if (band) { const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = band; f.Q.value = 1.1; end = end.connect(f) }
    if (shake) {
      const s = a.createOscillator(), depth = a.createGain(), wave = a.createGain()
      s.frequency.value = shake
      depth.gain.value = 0.45
      wave.gain.value = 0.55
      s.connect(depth).connect(wave.gain)
      s.start(t); s.stop(t + dur)
      end = end.connect(wave)
    }
    end.connect(g).connect(this.out)
    o.start(t); o.stop(t + dur)
  }
  /** One voice that starts and stops many times: a lark, a cricket. Each note is [second, hertz, length]. */
  chatter(t: number, notes: [at: number, hz: number, dur: number][], vol: number) {
    const o = this.a.createOscillator(), g = this.a.createGain(), [last, , long] = notes.at(-1)!
    g.gain.setValueAtTime(0, t)
    for (const [at, hz, dur] of notes) {
      o.frequency.setValueAtTime(hz, t + at)
      o.frequency.linearRampToValueAtTime(hz * 0.93, t + at + dur)
      g.gain.setValueAtTime(0, t + at)
      g.gain.linearRampToValueAtTime(vol, t + at + dur * 0.3)
      g.gain.linearRampToValueAtTime(0, t + at + dur)
    }
    o.connect(g).connect(this.out)
    o.start(t); o.stop(t + last + long)
  }
  /** Something struck: every part of it is [times the pitch, loudness, seconds until it is gone]. */
  strike(t: number, hz: number, vol: number, parts: [number, number, number][]) {
    for (const [ratio, share, dur] of parts) {
      const o = this.a.createOscillator(), g = this.a.createGain()
      o.frequency.value = hz * ratio
      g.gain.setValueAtTime(0, t)
      g.gain.linearRampToValueAtTime(vol * share, t + 0.004)
      g.gain.exponentialRampToValueAtTime(vol * share * 0.001, t + dur)
      o.connect(g).connect(this.out)
      o.start(t); o.stop(t + dur)
    }
  }
  /** A breath of noise that moves from one pitch to the next. */
  rush(t: number, dur: number, from: number, to: number, vol: number, { rise = dur * 0.3, q = 0.7 } = {}) {
    const s = this.a.createBufferSource(), f = this.a.createBiquadFilter(), g = this.a.createGain()
    s.buffer = this.noise
    s.loop = true
    f.type = 'bandpass'
    f.Q.value = q
    f.frequency.setValueAtTime(from, t)
    f.frequency.exponentialRampToValueAtTime(to, t + dur)
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(vol, t + rise)
    g.gain.setTargetAtTime(0, t + rise, (dur - rise) / 4)
    s.connect(f).connect(g).connect(this.out)
    s.start(t, between(0, 3)); s.stop(t + dur)
  }
}

const gull = (p: Player, t: number) => {
  const n = pick([1, 2, 5, 6, 7]), hz = between(0.9, 1.1), far = between(0.4, 1)
  for (let i = 0; i < n; i++) { const up = hz * between(0.94, 1.06); p.sing(t + i * 0.36 + between(0, 0.05), [[0, 640 * hz], [0.07, 1130 * up], [between(0.14, 0.2), 1010 * up], [between(0.24, 0.3), 700 * hz]], 0.085 * far * (1 - i * 0.08), { type: 'sawtooth', band: 2000, rise: 0.04 }) }
}
/** A willow warbler: a soft run of notes that sinks and fades. */
const warbler = (p: Player, t: number) => {
  let at = 0
  for (let i = 0, n = 15; i < n; i++) { const hz = 5300 - 2300 * (i / n) + between(-200, 200), dur = 0.07 + 0.05 * (i / n); p.sing(t + at, [[0, hz * 1.12], [dur, hz * 0.88]], 0.014 * (0.4 + Math.sin(((i + 1) / n) * 3) * 0.6), { tail: 0.03 }); at += dur + 0.06 }
}
/** A chaffinch: quicker and quicker, down the stairs, with a flourish at the bottom. */
const chaffinch = (p: Player, t: number) => {
  let at = 0
  for (let i = 0; i < 11; i++) { const hz = i < 5 ? 5000 : 3900; p.sing(t + at, [[0, hz * 1.15], [0.06, hz * 0.75]], 0.014, { tail: 0.02 }); at += 0.19 - i * 0.008 }
  p.sing(t + at, [[0, 2700], [0.08, 4600], [0.17, 2600]], 0.018)
}
/** A great tit: two notes, like a squeaky pump. */
const tit = (p: Player, t: number) => { for (let i = 0; i < 5; i++) { p.sing(t + i * 0.38, [[0, 5200], [0.1, 5100]], 0.012); p.sing(t + i * 0.38 + 0.17, [[0, 3800], [0.12, 3750]], 0.014) } }
/** A blackbird: slow, like a flute, and it never says the same thing twice. */
const blackbird = (p: Player, t: number) => {
  let at = 0
  for (let i = 0, n = pick([4, 5, 6]); i < n; i++) { const hz = pick([1750, 1950, 2200, 2350, 2600]), dur = between(0.12, 0.3); p.sing(t + at, [[0, hz], [dur * 0.5, hz * between(0.9, 1.15)], [dur, hz * between(0.85, 1.1)]], 0.018); at += dur + between(0.06, 0.12) }
  for (let i = 0; i < 4; i++) p.sing(t + at + i * 0.07, [[0, between(4500, 6500)], [0.04, between(3500, 5500)]], 0.006, { tail: 0.02 })
}
const GONG: [number, number, number][] = [[1, 1, 1.3], [2.02, 0.5, 0.9], [2.94, 0.35, 0.6], [4.3, 0.2, 0.3]]
const BELL: [number, number, number][] = [[0.5, 0.5, 5], [1, 0.8, 4], [1.2, 0.6, 3], [1.5, 0.3, 2.4], [2, 0.7, 2], [3, 0.25, 1]]

/** What belongs to the ground. Volumes are for somebody who has zoomed all the way in. */
const AIR = {
  // Water
  /** Open sea: one wave after the other. */
  waves: { where: 'sea', full: 0.5, beds: [{ type: 'lowpass', hz: 520, vol: 0.05, sway: [0.35, 0.2, 11] }], calls: [{ every: [3.5, 7], play: (p, t) => { const k = between(0.6, 1), long = between(4, 6); p.rush(t, long, 500, 1500, 0.05 * k, { rise: long * 0.35, q: 0.4 }); p.rush(t + long * 0.3, long * 0.8, 3200, 1900, 0.018 * k, { q: 0.4 }) } }] },
  /** Still water against a quay, a boat or a beach by a lake. */
  lapping: { where: 'water', full: 0.4, beds: [{ type: 'bandpass', hz: 420, q: 0.6, vol: 0.022, sway: [0.4, 0.25, 6] }], calls: [{ every: [0.7, 2.6], play: (p, t) => { for (let i = 0, n = pick([1, 2, 3]); i < n; i++) { const hz = between(350, 800); p.rush(t + i * between(0.14, 0.3), between(0.2, 0.4), hz, hz * 1.7, between(0.07, 0.16), { q: 2.5 }) } } }] },
  river: { where: 'water', full: 0.25, beds: [{ type: 'bandpass', hz: 750, q: 0.5, vol: 0.032, sway: [0.15, 0.12, 5] }, { type: 'bandpass', hz: 2300, q: 0.7, vol: 0.012, sway: [0.3, 0.2, 3.1] }] },
  rain: { where: 'all', beds: [{ type: 'highpass', hz: 3600, vol: 0.013, sway: [0.25, 0.1, 13] }, { type: 'bandpass', hz: 1100, q: 0.4, vol: 0.014, sway: [0.2, 0.1, 8] }], calls: [{ every: [0.15, 0.9], play: (p, t) => { const hz = between(900, 2600); p.sing(t, [[0, hz], [0.03, hz * 1.5]], between(0.004, 0.012), { rise: 0.003, tail: 0.03 }) } }] },
  // Weather and trees
  wind: { where: 'all', beds: [{ type: 'bandpass', hz: 480, q: 0.9, vol: 0.045, sway: [0.6, 0.4, 9] }] },
  /** High up or far north, where nothing stops it. */
  gale: { where: 'all', beds: [{ type: 'bandpass', hz: 420, q: 0.8, vol: 0.055, sway: [0.5, 0.4, 8] }, { type: 'bandpass', hz: 950, q: 9, vol: 0.03, sway: [0.8, 0.3, 6.3] }] },
  leaves: { where: 'wood', full: 0.3, beds: [{ type: 'bandpass', hz: 3400, q: 0.5, vol: 0.014, sway: [0.7, 0.15, 7] }, { type: 'bandpass', hz: 700, q: 0.6, vol: 0.014, sway: [0.6, 0.2, 10] }] },
  // Birds and other animals
  gulls: { where: 'sea', full: 0.35, calls: [{ every: [7, 20], play: gull }] },
  birds: { where: 'wood', full: 0.2, calls: [{ every: [3, 9], when: 'day', play: (p, t) => pick([warbler, chaffinch, tit, blackbird])(p, t) }] },
  /** The bird that sings furthest north. */
  warbler: { where: 'wood', full: 0.15, calls: [{ every: [6, 15], when: 'day', play: warbler }] },
  cuckoo: { where: 'wood', full: 0.3, calls: [{ every: [25, 60], when: 'day', play: (p, t) => { for (let i = 0, n = pick([5, 7, 9]); i < n; i++) { p.sing(t + i * 1.15, [[0, 640], [0.1, 670], [0.14, 650]], 0.03, { type: 'triangle' }); p.sing(t + i * 1.15 + 0.32, [[0, 530], [0.2, 520]], 0.03, { type: 'triangle' }) } } }] },
  /** A golden plover, alone on the bare mountain. */
  plover: { where: 'open', full: 0.5, calls: [{ every: [12, 28], when: 'day', play: (p, t) => { for (let i = 0, n = pick([1, 2, 3]); i < n; i++) p.sing(t + i * 2.6, [[0, 1900], [0.12, 2250], [0.55, 1980]], 0.018, { rise: 0.08, tail: 0.12 }) } }] },
  lark: { loud: 1.8, where: 'open', full: 0.4, calls: [{ every: [6, 14], when: 'day', play: (p, t) => { const notes: [number, number, number][] = []; for (let at = 0; at < 9;) { const hz = between(2800, 6000), dur = between(0.03, 0.07); for (let i = 0, n = pick([1, 2, 3, 5]); i < n; i++, at += dur + 0.025) notes.push([at, hz, dur]) } p.chatter(t, notes, 0.008) } }] },
  /** A black-throated diver on a lake in the forest. */
  diver: { where: 'water', full: 0.25, calls: [{ every: [22, 50], play: (p, t) => { for (let i = 0; i < 3; i++) { p.sing(t + i * 1.7, [[0, 560], [0.18, 540]], 0.025, { type: 'triangle', rise: 0.05 }); p.sing(t + i * 1.7 + 0.32, [[0, 620], [0.45, 760], [0.7, 1180], [0.95, 1120]], 0.04, { type: 'triangle', rise: 0.1, tail: 0.15 }) } } }] },
  owl: { where: 'wood', full: 0.25, calls: [{ every: [16, 35], when: 'night', play: (p, t) => { p.sing(t, [[0, 760], [0.25, 830], [0.9, 740]], 0.035, { rise: 0.15, tail: 0.15 }); p.sing(t + 3.4, [[0, 740], [0.12, 730]], 0.018); p.sing(t + 4, [[0, 760], [0.6, 840], [1.5, 730]], 0.035, { rise: 0.3, tail: 0.2, shake: 13 }) } }] },
  crickets: { loud: 2.5, where: 'open', full: 0.4, calls: [{ every: [0.6, 2.5], when: 'night', play: (p, t) => { const notes: [number, number, number][] = []; for (let i = 0; i < 6; i++) for (let k = 0; k < 3; k++) notes.push([i * 0.32 + k * 0.045, 4600, 0.035]); p.chatter(t, notes, 0.006) } }] },
  /** It has no voice, so it claps its beak. */
  stork: { where: 'open', full: 0.4, calls: [{ every: [18, 40], when: 'day', play: (p, t) => { let at = 0; for (let i = 0; i < 26; i++) { p.strike(t + at, between(1050, 1200), 0.035 * Math.min(1, (i + 4) / 12), [[1, 1, 0.05], [2.7, 0.5, 0.03]]); at += 0.13 - 0.05 * Math.sin((i / 26) * 3) } } }] },
  /** Cows, sheep, goats or reindeer with a bell around the neck. */
  bells: { where: 'open', full: 0.5, calls: [{ every: [1.5, 6], play: (p, t) => { const hz = pick([470, 560, 640, 790]); for (let i = 0, n = pick([1, 2, 2, 3]); i < n; i++) p.strike(t + i * between(0.3, 0.5), hz, between(0.012, 0.03), [[1, 1, 0.35], [1.51, 0.7, 0.25], [2.67, 0.5, 0.15], [4.1, 0.25, 0.08]]) } }] },
  // People
  /** Streets a little way off. */
  town: { where: 'town', full: 0.35, beds: [{ type: 'lowpass', hz: 330, vol: 0.05, sway: [0.3, 0.2, 12] }], calls: [{ every: [5, 14], play: (p, t) => { const dur = between(4, 6); p.cross(t, dur); p.rush(t, dur, 420, 330, between(0.03, 0.06), { rise: dur * 0.45, q: 0.6 }) } }] },
  church: { where: 'town', full: 0.3, calls: [{ every: [45, 100], play: (p, t) => { for (let i = 0, n = pick([3, 4, 5]); i < n; i++) p.strike(t + i * 2.1, 392, 0.018, BELL) } }] },
  /** Ropes against the masts of sailing boats. */
  masts: { loud: 2.5, where: 'water', full: 0.4, calls: [{ every: [2, 7], play: (p, t) => { const hz = between(2100, 3300); for (let i = 0, n = pick([2, 3, 4, 6]), at = 0; i < n; i++, at += between(0.12, 0.35)) p.strike(t + at, hz * between(0.99, 1.01), between(0.004, 0.011), [[1, 1, 0.25], [2.3, 0.4, 0.12]]) } }] },
  /** A big ship that leaves. */
  horn: { loud: 2.5, where: 'sea', full: 0.5, calls: [{ every: [50, 120], play: (p, t) => { p.sing(t, [[0, 138], [2.4, 138]], 0.03, { type: 'sawtooth', band: 380, rise: 0.25, tail: 0.5 }); p.sing(t, [[0, 174], [2.4, 174]], 0.025, { type: 'sawtooth', band: 420, rise: 0.25, tail: 0.5 }) } }] },
  /** A snekke, the small wooden motor boat of the south coast: tonk, tonk, tonk. */
  snekke: { where: 'sea', full: 0.4, calls: [{ every: [16, 36], play: (p, t) => { p.cross(t, 12); for (let i = 0; i < 34; i++) { const k = Math.sin(((i + 1) / 35) * Math.PI); p.sing(t + i * 0.35, [[0, 260], [0.07, 140]], 0.03 * k, { type: 'triangle', rise: 0.005, tail: 0.04 }); p.rush(t + i * 0.35, 0.1, 900, 500, 0.06 * k, { rise: 0.005 }) } } }] },
} satisfies Record<string, Wild>

/** Notes of a scale, `n` steps up from `root` (in hertz). */
const step = (root: number, scale: number[], n: number) => root * 2 ** ((scale[((n % scale.length) + scale.length) % scale.length] + 12 * Math.floor(n / scale.length)) / 12)
const midi = (n: number) => 440 * 2 ** ((n - 69) / 12)
const PIANO: [number, number, number][] = [[1, 1, 1.8], [2, 0.5, 1.2], [3, 0.22, 0.8], [4, 0.1, 0.5]], STRING: [number, number, number][] = [[1, 1, 0.9], [2, 0.6, 0.6], [3, 0.4, 0.4], [5, 0.2, 0.2]]
const ANVIL: [number, number, number][] = [[1, 1, 0.5], [1.48, 0.7, 0.35], [2.76, 0.5, 0.25], [4.07, 0.3, 0.12]], WOOD: [number, number, number][] = [[1, 1, 0.09], [2.4, 0.5, 0.05]]
/** Somebody talking too far away to be understood. */
const mumble = (p: Player, t: number, low: number, n: number, vol: number) => { let at = 0; for (let i = 0; i < n; i++) { const hz = low * between(0.85, 1.25), dur = between(0.08, 0.2); p.sing(t + at, [[0, hz], [dur, hz * between(0.8, 1.05)]], vol * between(0.5, 1), { type: 'sawtooth', band: pick([500, 700, 1100, 1600]), rise: 0.03 }); at += dur + between(0.03, 0.12) } }
const cheer = (p: Player, t: number, dur: number, vol: number) => { p.rush(t, dur, 700, 1100, vol, { rise: dur * 0.25, q: 0.9 }); p.rush(t + 0.1, dur, 1500, 2100, vol * 0.5, { rise: dur * 0.3, q: 1.2 }); for (let i = 0; i < 7; i++) p.sing(t + between(0, dur * 0.4), [[0, between(280, 420)], [0.3, between(420, 640)], [between(0.7, 1.2), between(300, 420)]], vol * 0.12, { type: 'sawtooth', band: 1100, rise: 0.15, tail: 0.2 }) }
const LYDIAN = [0, 2, 4, 6, 7, 9, 11], BLUES = [0, 3, 5, 6, 7, 10]
/** `beats` is [steps up the scale, beats] and so on. */
const line = (notes: [n: number, beats: number][], beat: number, each: (n: number, at: number, dur: number) => void) => { let at = 0; for (const [n, beats] of notes) { each(n, at, beats * beat); at += beats * beat } }
const roam = (n: number, from: number, longs: number[]) => { let at = from; return Array.from({ length: n }, (_, i): [number, number] => { at += pick([-2, -1, -1, 1, 1, 2]); return [i === n - 1 ? 0 : at, i === n - 1 ? 3 : pick(longs)] }) }
const growl = (p: Player, t: number, hz: number, dur: number, vol: number, shake = 24) => p.sing(t, [[0, hz * 0.85], [dur * 0.3, hz * 1.2], [dur, hz * 0.7]], vol, { type: 'sawtooth', band: 480, shake, rise: dur * 0.2, tail: dur * 0.3 })
const wheels = (p: Player, t: number, n: number, gap: number, vol: number) => { for (let i = 0; i < n; i++) for (const k of [0, 0.13]) p.rush(t + i * gap + k, 0.09, 900, 350, vol * Math.sin(((i + 1) / (n + 1)) * Math.PI), { rise: 0.008, q: 1.5 }) }

/** What comes from one thing on the map. */
const NEAR = {
  waterfall: { loud: 1.2, beds: [{ type: 'lowpass', hz: 700, vol: 0.05, sway: [0.12, 0.1, 9] }, { type: 'bandpass', hz: 1900, q: 0.4, vol: 0.022, sway: [0.15, 0.1, 6] }] },
  cranes: { loud: 1.8, calls: [{ every: [2, 6], when: 'day', play: (p, t) => { for (let i = 0, n = pick([2, 3]); i < n; i++) p.sing(t + i * 0.95, [[0, 560], [0.1, 760], [0.55, 700]], 0.05, { type: 'sawtooth', band: 1300, shake: 27, rise: 0.05, tail: 0.12 }) } }] },
  /** Twice on the bell, and wheels that sing in the bend. */
  tram: { beds: [{ type: 'bandpass', hz: 330, q: 0.8, vol: 0.05, sway: [0.4, 0.2, 2.7] }], calls: [{ every: [5, 11], play: (p, t) => { p.strike(t, 1180, 0.02, GONG); p.strike(t + 0.3, 1180, 0.024, GONG); p.rush(t + 1.2, 1.6, 2700, 3300, 0.018, { rise: 0.6, q: 14 }) } }] },
  // Water and ice
  /** The tide in a hurry. */
  maelstrom: { loud: 0.84, beds: [{ type: 'lowpass', hz: 420, vol: 0.09, sway: [0.4, 0.4, 3.1] }, { type: 'bandpass', hz: 1300, q: 0.6, vol: 0.03, sway: [0.6, 0.5, 2.2] }] },
  drip: { calls: [{ every: [0.5, 2.2], play: (p, t) => { const hz = between(700, 1500); for (let i = 0; i < 4; i++) p.sing(t + i * 0.21, [[0, hz], [0.05, hz * 1.9]], 0.05 / (i * 1.6 + 1), { rise: 0.004, tail: 0.04 }) } }] },
  glacier: { loud: 0.64, beds: [{ type: 'bandpass', hz: 300, q: 0.8, vol: 0.03, sway: [0.6, 0.3, 9] }], calls: [{ every: [4, 10], play: (p, t) => { p.rush(t, 0.12, 2600, 900, 0.16, { rise: 0.004, q: 1 }); p.rush(t + 0.06, 3.5, 160, 90, 0.35, { rise: 0.15 }); for (let i = 0; i < 6; i++) p.rush(t + 0.3 + i * between(0.12, 0.3), 0.06, between(1200, 3000), 700, 0.04, { rise: 0.003, q: 2 }) } }] },
  splash: { calls: [{ every: [3, 8], play: (p, t) => { p.rush(t, 0.9, 1500, 500, 0.11, { rise: 0.02, q: 0.5 }); p.rush(t + 0.12, 0.7, 420, 900, 0.07, { rise: 0.05, q: 1.6 }); mumble(p, t + 0.8, pick([210, 280, 330]), 4, 0.03) } }] },
  // Trains, boats and machines
  steamtrain: { loud: 0.68, calls: [{ every: [9, 16], play: (p, t) => { for (const hz of [523, 622, 740]) p.sing(t, [[0, hz * 0.94], [0.12, hz], [1.1, hz * 0.99]], 0.018, { type: 'triangle', rise: 0.08, tail: 0.25 }); for (let i = 0, at = 1.6; i < 22; i++) { p.rush(t + at, 0.3, 850, 300, (i % 4 ? 0.05 : 0.09) * Math.min(1, (24 - i) / 10), { rise: 0.02, q: 0.6 }); at += 0.46 - i * 0.012 } } }] },
  train: { loud: 1.8, calls: [{ every: [8, 15], play: (p, t) => { for (const [k, hz] of [[0, 370], [0.45, 311]]) p.sing(t + k, [[0, hz], [0.4, hz]], 0.022, { type: 'sawtooth', band: 900, tail: 0.1 }); p.cross(t, 8); p.rush(t + 0.8, 7, 260, 420, 0.07, { rise: 3 }); wheels(p, t + 1.2, 9, 0.62, 0.09) } }] },
  /** An old steamer: a deep whistle, and paddles or pistons. */
  steamer: { loud: 0.55, calls: [{ every: [9, 17], play: (p, t) => { for (const hz of [196, 247, 294]) p.sing(t, [[0, hz * 0.95], [0.2, hz], [1.6, hz]], 0.022, { type: 'triangle', rise: 0.12, tail: 0.4 }); for (let i = 0; i < 12; i++) { p.rush(t + 2.2 + i * 0.6, 0.35, 380, 220, 0.09, { rise: 0.05 }); p.rush(t + 2.45 + i * 0.6, 0.3, 1600, 900, 0.025, { rise: 0.08 }) } } }] },
  foghorn: { calls: [{ every: [8, 14], play: (p, t) => { p.sing(t, [[0, 118], [1.7, 116]], 0.06, { type: 'sawtooth', band: 330, rise: 0.12, tail: 0.1 }); p.sing(t + 1.75, [[0, 88], [0.5, 80]], 0.06, { type: 'sawtooth', band: 260, tail: 0.3 }) } }] },
  /** One with propellers. */
  plane: { calls: [{ every: [9, 18], play: (p, t) => { p.cross(t, 9); for (const hz of [92, 95.5]) p.sing(t, [[0, hz * 1.06], [4.5, hz * 1.04], [6, hz * 0.94], [9, hz * 0.92]], 0.06, { type: 'sawtooth', band: 420, rise: 4, tail: 0.5 }) } }] },
  jet: { loud: 0.72, calls: [{ every: [10, 20], play: (p, t) => { p.cross(t, 8); p.rush(t, 8, 300, 1500, 0.12, { rise: 3, q: 0.5 }); p.rush(t + 1, 7, 2600, 1200, 0.02, { rise: 2, q: 5 }) } }] },
  rocket: { loud: 0.58, calls: [{ every: [10, 20], play: (p, t) => { for (let i = 0; i < 3; i++) p.sing(t + i * 0.7, [[0, 880], [0.12, 880]], 0.02); p.sing(t + 2.1, [[0, 1320], [0.4, 1320]], 0.02); p.rush(t + 2.5, 6, 90, 700, 0.3, { rise: 0.8, q: 0.4 }) } }] },
  gondola: { loud: 2.7, beds: [{ type: 'bandpass', hz: 240, q: 5, vol: 0.05, sway: [0.2, 0.05, 4] }], calls: [{ every: [3, 6], play: (p, t) => { for (let i = 0; i < 4; i++) p.strike(t + i * 0.11, 340, 0.03, WOOD) } }] },
  windmill: { loud: 1.9, calls: [{ every: [1.7, 1.9], play: (p, t) => { p.rush(t, 1.5, 420, 260, 0.08, { rise: 0.6 }); p.sing(t + 0.7, [[0, 330], [0.2, 410], [0.4, 350]], 0.008, { type: 'sawtooth', band: 900, shake: 31, rise: 0.1 }) } }] },
  factory: { loud: 1.6, beds: [{ type: 'lowpass', hz: 200, vol: 0.06, sway: [0.1, 0.05, 3] }], calls: [{ every: [1.55, 1.6], play: (p, t) => { p.rush(t, 0.25, 500, 200, 0.1, { rise: 0.01 }); p.strike(t + 0.4, 250, 0.03, WOOD); p.rush(t + 0.8, 0.5, 2600, 3600, 0.022, { rise: 0.03 }); p.strike(t + 1.2, 250, 0.02, WOOD) } }] },
  robot: { loud: 2.8, calls: [{ every: [1.4, 3.6], play: (p, t) => { const hz = between(260, 420); p.sing(t, [[0, hz], [0.35, hz * 1.8], [0.6, hz * 1.75], [0.85, hz]], 0.014, { type: 'sawtooth', band: 1300 }); p.rush(t + 0.95, 0.12, 2400, 1400, 0.05, { rise: 0.005 }) } }] },
  /** Dots and dashes. It says WANDER. */
  morse: { loud: 1.6, calls: [{ every: [5, 9], play: (p, t) => { let at = 0; for (const letter of ['.--', '.-', '-.', '-..', '.', '.-.']) { for (const c of letter) { const dur = c === '.' ? 0.06 : 0.18; p.sing(t + at, [[0, 720], [dur, 720]], 0.02, { rise: 0.005, tail: 0.01 }); at += dur + 0.06 } at += 0.14 } } }] },
  satellite: { loud: 1.6, calls: [{ every: [2.5, 5], play: (p, t) => { for (let i = 0; i < 5; i++) p.sing(t + i * 0.13, [[0, pick([980, 1310, 1470, 1960])], [0.07, 1200]], 0.013, { rise: 0.01 }) ; p.rush(t, 1, 3000, 2200, 0.012, { q: 3 }) } }] },
  hum: { loud: 1.2, beds: [{ type: 'bandpass', hz: 100, q: 22, vol: 0.4 }, { type: 'bandpass', hz: 400, q: 30, vol: 0.12, sway: [0.3, 0, 3] }] },
  coaster: { calls: [{ every: [7, 12], play: (p, t) => { for (let i = 0; i < 16; i++) p.strike(t + i * 0.13, 420, 0.02, WOOD); p.cross(t + 2.3, 4); p.rush(t + 2.3, 3.6, 350, 900, 0.13, { rise: 0.9 }); for (let i = 0; i < 6; i++) p.sing(t + 2.6 + i * 0.12, [[0, between(600, 800)], [0.5, between(900, 1250)], [1.7, between(600, 850)]], 0.007, { type: 'sawtooth', band: 1800, rise: 0.3, tail: 0.3 }) } }] },
  car: { loud: 1.2, calls: [{ every: [5, 10], play: (p, t) => { p.cross(t, 4.5); for (const k of [1, 1.51]) p.sing(t, [[0, 95 * k], [1.1, 210 * k], [1.2, 130 * k], [2.4, 250 * k], [2.5, 160 * k], [4.4, 120 * k]], 0.035, { type: 'sawtooth', band: 520, rise: 0.5, tail: 0.3 }) } }] },
  // At work
  forge: { loud: 1.7, beds: [{ type: 'lowpass', hz: 260, vol: 0.04, sway: [0.5, 0.2, 2.6] }], calls: [{ every: [2.5, 5], play: (p, t) => { const hz = between(1150, 1300); for (let i = 0, n = pick([3, 4, 5]); i < n; i++) { p.strike(t + i * 0.42, hz, 0.03, ANVIL); p.strike(t + i * 0.42 + 0.17, hz * 1.01, 0.008, ANVIL) } } }] },
  /** Small hammers on silver. */
  silversmith: { loud: 2, calls: [{ every: [1.5, 4], play: (p, t) => { const hz = between(2500, 2900); for (let i = 0, n = pick([4, 6, 8]); i < n; i++) p.strike(t + i * 0.19, hz * between(0.99, 1.01), between(0.006, 0.013), ANVIL) } }] },
  pickaxe: { loud: 1.7, calls: [{ every: [2.5, 5], play: (p, t) => { for (let i = 0, n = pick([2, 3, 4]); i < n; i++) for (let k = 0; k < 3; k++) { p.strike(t + i * 0.9 + k * 0.19, 1750, 0.024 / (1 + k * 1.8), ANVIL); p.rush(t + i * 0.9 + k * 0.19, 0.1, 1800, 600, 0.05 / (1 + k * 2), { rise: 0.004 }) } } }] },
  sawmill: { loud: 2.1, calls: [{ every: [4, 7], play: (p, t) => { for (let i = 0; i < 8; i++) { p.rush(t + i * 0.42, 0.22, 900, 1900, 0.09, { rise: 0.08, q: 1.4 }); p.rush(t + i * 0.42 + 0.21, 0.2, 1500, 800, 0.045, { rise: 0.07, q: 1.4 }) } p.strike(t + 3.6, 210, 0.08, WOOD) } }] },
  /** A hammer and a plank. */
  carpenter: { loud: 1.3, calls: [{ every: [2.5, 6], play: (p, t) => { for (let i = 0, n = pick([3, 4, 5]); i < n; i++) { p.strike(t + i * 0.33, 480 + i * 35, 0.06, WOOD); p.rush(t + i * 0.33, 0.06, 1300, 500, 0.07, { rise: 0.003 }) } } }] },
  loom: { loud: 1.7, calls: [{ every: [1.3, 1.4], play: (p, t) => { p.strike(t, 330, 0.04, WOOD); p.rush(t + 0.18, 0.3, 1200, 2200, 0.022, { rise: 0.1 }); p.strike(t + 0.55, 260, 0.06, WOOD); p.strike(t + 0.66, 240, 0.035, WOOD) } }] },
  fire: { beds: [{ type: 'lowpass', hz: 480, vol: 0.05, sway: [0.5, 0.4, 1.7] }], calls: [{ every: [0.08, 0.5], play: (p, t) => p.rush(t, between(0.02, 0.07), between(1500, 4200), 900, between(0.03, 0.12), { rise: 0.002, q: 1.2 }) }] },
  coffee: { calls: [{ every: [4, 8], play: (p, t) => { p.rush(t, 2.2, 4200, 5200, 0.05, { rise: 0.1, q: 0.8 }); p.rush(t + 0.4, 1.8, 700, 1500, 0.04, { rise: 0.5, q: 2 }); for (const [k, hz] of [[2.6, 2350], [2.8, 2480], [3.5, 2200]]) p.strike(t + k, hz, 0.012, [[1, 1, 0.2], [2.7, 0.4, 0.1]]) } }] },
  /** A finger around the rim, and a glass that is tapped. */
  glass: { loud: 1.8, calls: [{ every: [3, 7], play: (p, t) => { const hz = pick([1047, 1175, 1319, 1568]); p.sing(t, [[0, hz], [2, hz * 1.002]], 0.014, { rise: 0.9, tail: 0.6 }); p.strike(t + 2.6, hz * 1.5, 0.018, [[1, 1, 1.4], [2.3, 0.4, 0.7], [4.2, 0.2, 0.3]]) } }] },
  coins: { loud: 2.1, calls: [{ every: [2, 5], play: (p, t) => { for (let i = 0, n = pick([3, 5, 7]), at = 0; i < n; i++) { p.strike(t + at, between(3100, 4300), 0.012, [[1, 1, 0.3], [1.6, 0.6, 0.2]]); at += between(0.05, 0.2) } } }] },
  typing: { loud: 1.7, calls: [{ every: [1.5, 4], play: (p, t) => { let at = 0; for (let i = 0, n = pick([6, 9, 12]); i < n; i++) { p.rush(t + at, 0.045, 2400, 1000, between(0.05, 0.1), { rise: 0.002, q: 1.4 }); at += between(0.08, 0.2) } p.strike(t + at + 0.1, 2100, 0.016, [[1, 1, 0.7]]); p.rush(t + at + 0.3, 0.4, 900, 1400, 0.03) } }] },
  clock: { loud: 2.1, calls: [{ every: [0.99, 1.01], play: (p, t) => { p.strike(t, 1150, 0.03, WOOD); p.strike(t + 0.5, 900, 0.022, WOOD) } }] },
  // Crowds and games
  crowd: { loud: 1.2, beds: [{ type: 'bandpass', hz: 520, q: 1, vol: 0.05, sway: [0.35, 0.2, 1.9] }], calls: [{ every: [0.3, 1.3], play: (p, t) => mumble(p, t, pick([115, 130, 190, 220, 250]), pick([4, 6, 8]), 0.035) }] },
  children: { loud: 2.6, calls: [{ every: [1, 3], play: (p, t) => { for (let i = 0, n = pick([2, 3, 5]), hz = between(420, 620); i < n; i++) p.sing(t + i * 0.2, [[0, hz], [0.06, hz * 1.35], [0.14, hz * 0.95]], 0.025, { type: 'sawtooth', band: 1500, rise: 0.02 }) } }] },
  football: { loud: 0.71, beds: [{ type: 'bandpass', hz: 620, q: 0.8, vol: 0.05, sway: [0.5, 0.2, 4] }], calls: [{ every: [2, 5], play: (p, t) => { p.rush(t, 0.12, 260, 120, 0.4, { rise: 0.004 }); if (Math.random() < 0.6) p.rush(t + 0.9, 0.12, 260, 120, 0.3, { rise: 0.004 }); mumble(p, t + 0.4, 200, 2, 0.05) } }, { every: [8, 15], play: (p, t) => { p.sing(t, [[0, 2650], [0.5, 2700]], 0.02, { shake: 34, rise: 0.02 }); cheer(p, t + 1, 3.2, 0.1) } }] },
  /** Skis on snow, a second of nothing, and then everybody at once. */
  skijump: { loud: 0.71, calls: [{ every: [7, 12], play: (p, t) => { p.rush(t, 1.7, 700, 2600, 0.09, { rise: 1.4 }); p.rush(t + 3.1, 0.25, 500, 200, 0.2, { rise: 0.01 }); cheer(p, t + 3.3, 3, 0.1); for (let i = 0; i < 14; i++) p.strike(t + 3.4 + i * 0.19 + between(0, 0.05), pick([540, 690, 820]), 0.014, [[1, 1, 0.3], [1.51, 0.7, 0.2], [2.67, 0.4, 0.1]]) } }] },
  skis: { loud: 1.6, calls: [{ every: [1.5, 3.5], play: (p, t) => { for (let i = 0; i < 4; i++) p.rush(t + i * 0.62, 0.5, 1700, 2900, 0.05, { rise: 0.16, q: 0.8 }) } }] },
  skates: { loud: 2.3, calls: [{ every: [1.5, 3.5], play: (p, t) => { p.cross(t, 2.4); for (let i = 0; i < 4; i++) p.rush(t + i * 0.55, 0.42, 2600, 4600, 0.045, { rise: 0.1, q: 1.6 }) } }] },
  // Music
  /** A Hardanger fiddle: the strings underneath sing along. */
  fiddle: { loud: 2.3, calls: [{ every: [5, 9], play: (p, t) => { const root = 440; line(roam(14, 4, [0.5, 0.5, 1]), 0.3, (n, at, dur) => { const hz = step(root, LYDIAN, n); p.sing(t + at, [[0, hz * 0.99], [0.03, hz], [dur, hz]], 0.022, { type: 'sawtooth', band: 2300, rise: 0.03, tail: 0.04 }); p.sing(t + at, [[0, hz * 1.12], [0.04, hz]], 0.012, { type: 'sawtooth', band: 2300, rise: 0.01 }) }); for (const hz of [root, root * 1.5]) p.sing(t, [[0, hz], [3.6, hz]], 0.009, { type: 'sawtooth', band: 1500, rise: 0.1, tail: 0.4 }) } }] },
  /** Grieg's Morning Mood, by somebody who practises. */
  piano: { calls: [{ every: [6, 11], play: (p, t) => { const morning: [number, number][] = [[83, 1], [80, 1], [78, 1], [76, 1], [78, 1], [80, 1], [83, 1], [80, 1], [78, 1], [76, 1], [78, 0.5], [80, 0.5], [78, 0.5], [80, 0.5]]; line(morning, 0.36, (n, at) => p.strike(t + at, midi(n), 0.03, PIANO)); for (const [k, n] of [[0, 52], [0, 59], [2.16, 52], [2.16, 56]]) p.strike(t + k, midi(n), 0.022, PIANO) } }] },
  organ: { loud: 0.76, calls: [{ every: [7, 12], play: (p, t) => { [[60, 64, 67, 48], [65, 69, 60, 53], [62, 67, 71, 43], [60, 64, 72, 48]].forEach((chord, i) => { for (const n of chord) for (const [k, share] of [[1, 1], [2, 0.5], [4, 0.2]]) p.sing(t + i * 1.4, [[0, midi(n) * k], [1.3, midi(n) * k]], 0.012 * share, { rise: 0.08, tail: i === 3 ? 1.2 : 0.15 }) }) } }] },
  choir: { loud: 1.9, calls: [{ every: [7, 12], play: (p, t) => { [[57, 60, 64], [55, 60, 65], [55, 59, 62], [48, 60, 64]].forEach((chord, i) => { for (const n of chord) for (const off of [0.996, 1.005]) p.sing(t + i * 1.7, [[0, midi(n) * off * 0.98], [0.2, midi(n) * off], [1.6, midi(n) * off]], 0.013, { type: 'sawtooth', band: 650, rise: 0.25, tail: 0.3 }) }) } }] },
  trumpet: { loud: 2.2, calls: [{ every: [5, 9], play: (p, t) => line(roam(9, 5, [0.5, 1, 1, 1.5]), 0.24, (n, at, dur) => { const hz = step(294, BLUES, n); p.sing(t + at, [[0, hz * 0.94], [0.05, hz], [dur * 0.9, hz]], 0.03, { type: 'sawtooth', band: 1500, rise: 0.03, tail: 0.06 }) }) }] },
  /** The blues, on a guitar. */
  blues: { loud: 0.6, calls: [{ every: [5, 9], play: (p, t) => { line(roam(10, 4, [0.5, 1, 1]), 0.3, (n, at) => p.strike(t + at, step(196, BLUES, n), 0.05, STRING)); for (let i = 0; i < 8; i++) p.strike(t + i * 0.45, i % 2 ? 98 * 1.5 : 98, 0.045, STRING) } }] },
  /** Loud guitars, behind a wall. */
  rock: { loud: 0.69, calls: [{ every: [5, 9], play: (p, t) => { [[0, 98], [2, 117], [4, 131], [6, 98], [7, 117], [8, 98]].forEach(([k, hz], i) => { for (const r of [1, 1.5, 2]) p.sing(t + k * 0.28, [[0, hz * r], [i === 5 ? 1.4 : 0.4, hz * r]], 0.035, { type: 'square', band: 800, rise: 0.01, tail: 0.1 }) }); for (let i = 0; i < 10; i++) { p.rush(t + i * 0.28, 0.12, i % 2 ? 1800 : 130, i % 2 ? 1200 : 60, i % 2 ? 0.06 : 0.4, { rise: 0.004 }) } } }] },
  /** Boys and girls with drums, once around the block. */
  drums: { loud: 1.8, calls: [{ every: [4, 8], play: (p, t) => { p.cross(t, 6); for (let bar = 0; bar < 4; bar++) for (const [k, loud] of [[0, 1], [0.25, 0.4], [0.375, 0.4], [0.5, 0.8], [0.75, 0.5], [1, 1], [1.125, 0.4], [1.25, 0.5], [1.375, 0.4], [1.5, 0.9]]) p.rush(t + (bar * 2 + k) * 0.62, 0.13, 1500, 700, 0.085 * loud, { rise: 0.003, q: 0.6 }) } }] },
  brass: { loud: 2, calls: [{ every: [6, 11], play: (p, t) => { line([[60, 1], [60, 0.5], [60, 0.5], [64, 1], [67, 1], [65, 0.5], [64, 0.5], [62, 1], [67, 0.5], [67, 0.5], [60, 2]], 0.42, (n, at, dur) => { for (const [k, v] of [[1, 1], [0.8409, 0.5]]) p.sing(t + at, [[0, midi(n + 5) * k], [dur * 0.8, midi(n + 5) * k]], 0.024 * v, { type: 'sawtooth', band: 1000, rise: 0.03 }) }); for (let i = 0; i < 8; i++) p.sing(t + i * 0.42, [[0, i % 2 ? 131 : 87], [0.2, i % 2 ? 131 : 87]], 0.035, { type: 'sawtooth', band: 330 }) } }] },
  accordion: { loud: 2.8, calls: [{ every: [6, 11], play: (p, t) => { const waltz: [number, number][] = [[69, 1], [73, 1], [76, 1], [76, 1.5], [74, 0.5], [73, 1], [71, 1], [74, 1], [78, 1], [76, 3]]; line(waltz, 0.33, (n, at, dur) => { for (const off of [0.997, 1.004]) p.sing(t + at, [[0, midi(n) * off], [dur * 0.92, midi(n) * off]], 0.014, { type: 'sawtooth', band: 1700, rise: 0.03 }) }); for (let i = 0; i < 12; i++) for (const n of i % 3 ? [57, 61] : [45]) p.sing(t + i * 0.33, [[0, midi(n)], [0.18, midi(n)]], 0.013, { type: 'sawtooth', band: 700 }) } }] },
  /** Small bells in a tower, one phrase. */
  carillon: { loud: 1.7, calls: [{ every: [8, 14], play: (p, t) => [72, 76, 79, 84, 79, 76, 72, 67, 72].forEach((n, i) => p.strike(t + i * 0.42, midi(n), 0.02, [[1, 1, 2.2], [1.19, 0.35, 1.6], [2, 0.6, 1.2], [3, 0.2, 0.6]])) }] },
  bell: { calls: [{ every: [5, 9], play: (p, t) => { for (let i = 0; i < 3; i++) p.strike(t + i * 1.7, 440, 0.028, BELL) } }] },
  // Animals
  cows: { loud: 0.79, calls: [{ every: [4, 9], play: (p, t) => { const hz = between(125, 165); p.sing(t, [[0, hz * 0.85], [0.35, hz * 1.15], [1.1, hz * 1.1], [1.5, hz * 0.8]], 0.09, { type: 'sawtooth', band: 520, rise: 0.25, tail: 0.15 }) } }, { every: [1.5, 5], play: (p, t) => { for (let i = 0; i < 2; i++) p.strike(t + i * 0.45, pick([430, 520]), 0.02, [[1, 1, 0.35], [1.51, 0.7, 0.25], [2.67, 0.5, 0.15]]) } }] },
  sheep: { loud: 1.8, calls: [{ every: [2, 6], play: (p, t) => { const hz = pick([240, 290, 420]); p.sing(t, [[0, hz], [0.15, hz * 1.12], [0.7, hz * 0.95]], 0.06, { type: 'sawtooth', band: 1150, shake: 11, rise: 0.05, tail: 0.1 }) } }] },
  goats: { loud: 2.3, calls: [{ every: [2, 6], play: (p, t) => { const hz = pick([330, 390, 520]); p.sing(t, [[0, hz * 0.9], [0.1, hz * 1.15], [0.6, hz]], 0.05, { type: 'sawtooth', band: 1700, shake: 15, rise: 0.03, tail: 0.08 }) } }, { every: [2, 6], play: (p, t) => p.strike(t, pick([880, 990]), 0.016, [[1, 1, 0.3], [1.51, 0.6, 0.2], [2.67, 0.4, 0.1]]) }] },
  horses: { loud: 2.1, calls: [{ every: [4, 8], play: (p, t) => { p.cross(t, 4); for (let i = 0; i < 9; i++) for (const k of [0, 0.19]) p.strike(t + i * 0.42 + k, k ? 560 : 640, 0.05, WOOD); if (Math.random() < 0.5) p.sing(t + 4.2, [[0, 700], [0.15, 1150], [0.9, 520]], 0.028, { type: 'sawtooth', band: 1500, shake: 17, rise: 0.06, tail: 0.15 }) } }] },
  dog: { loud: 0.8, calls: [{ every: [3, 8], play: (p, t) => { for (let i = 0, n = pick([1, 2, 3]); i < n; i++) { p.sing(t + i * 0.32, [[0, 380], [0.04, 620], [0.12, 330]], 0.09, { type: 'sawtooth', band: 950, rise: 0.01, tail: 0.03 }); p.rush(t + i * 0.32, 0.1, 1400, 700, 0.04, { rise: 0.01 }) } } }] },
  /** Many dogs who would like to leave now. */
  huskies: { calls: [{ every: [0.5, 1.8], play: (p, t) => { const hz = between(0.8, 1.3); if (Math.random() < 0.25) p.sing(t, [[0, 380 * hz], [0.5, 640 * hz], [1.4, 620 * hz], [2, 430 * hz]], 0.03, { type: 'triangle', rise: 0.3, tail: 0.3 }); else p.sing(t, [[0, 420 * hz], [0.04, 720 * hz], [0.11, 400 * hz]], 0.06, { type: 'sawtooth', band: 1100, rise: 0.01, tail: 0.03 }) } }] },
  hens: { loud: 1.4, calls: [{ every: [1, 3.5], play: (p, t) => { for (let i = 0, n = pick([3, 4, 6]); i < n; i++) p.sing(t + i * 0.24, [[0, 520], [0.03, 760], [0.08, 480]], 0.035, { type: 'sawtooth', band: 1300, rise: 0.01, tail: 0.02 }); if (Math.random() < 0.4) p.sing(t + 1.5, [[0, 560], [0.12, 1050], [0.35, 700]], 0.045, { type: 'sawtooth', band: 1600 }) } }] },
  bees: { loud: 1.5, beds: [{ type: 'bandpass', hz: 235, q: 14, vol: 0.22, sway: [0.4, 0.12, 1.3] }, { type: 'bandpass', hz: 470, q: 14, vol: 0.1, sway: [0.4, 0.12, 1.1] }] },
  kittiwakes: { loud: 1.3, calls: [{ every: [0.4, 1.4], play: (p, t) => { const hz = between(0.9, 1.15), far = between(0.4, 1); for (const [k, a, b, dur] of [[0, 900, 1250, 0.12], [0.16, 1300, 1150, 0.1], [0.3, 1050, 1500, 0.36]]) p.sing(t + k, [[0, a * hz], [dur * 0.4, b * hz], [dur, a * hz * 0.85]], 0.05 * far, { type: 'sawtooth', band: 2500, rise: 0.02 }) } }] },
  puffins: { calls: [{ every: [2, 5], play: (p, t) => growl(p, t, 190, 0.9, 0.09, 19) }] },
  eagle: { loud: 2, calls: [{ every: [4, 9], play: (p, t) => { for (let i = 0; i < 7; i++) p.sing(t + i * 0.24, [[0, 900 + i * 25], [0.05, 1450 - i * 30], [0.15, 1000]], 0.04 * (1 - i * 0.08), { type: 'sawtooth', band: 2200, rise: 0.015 }) } }] },
  crows: { loud: 2.5, calls: [{ every: [2, 6], play: (p, t) => { for (let i = 0, n = pick([2, 3, 4]); i < n; i++) p.sing(t + i * 0.42, [[0, 480], [0.08, 610], [0.26, 500]], 0.06, { type: 'sawtooth', band: 1500, shake: 62, rise: 0.02 }) } }] },
  /** Jackdaws around a tower. */
  jackdaws: { loud: 2, calls: [{ every: [0.8, 3], when: 'day', play: (p, t) => { for (let i = 0, n = pick([1, 1, 2]); i < n; i++) p.sing(t + i * 0.2, [[0, 1500], [0.03, 1900], [0.11, 1000]], 0.04, { type: 'sawtooth', band: 2300, rise: 0.008, tail: 0.03 }) } }] },
  penguins: { loud: 2.7, calls: [{ every: [2, 5], play: (p, t) => { for (let i = 0; i < 6; i++) p.sing(t + i * 0.27, [[0, 330 + i * 15], [0.18, 420 + i * 15]], 0.05, { type: 'sawtooth', band: 1200, shake: 48, rise: 0.02 }) } }] },
  frogs: { loud: 2.6, calls: [{ every: [0.7, 2], play: (p, t) => { const hz = between(0.85, 1.2); for (let i = 0, n = pick([2, 3, 4]); i < n; i++) p.sing(t + i * 0.26, [[0, 420 * hz], [0.14, 520 * hz]], 0.045, { type: 'sawtooth', band: 900, shake: 55, rise: 0.02 }) } }] },
  whale: { loud: 0.57, calls: [{ every: [4, 8], play: (p, t) => { p.rush(t, 1.8, 900, 500, 0.15, { rise: 0.06, q: 0.5 }); p.sing(t + 2, [[0, 240], [0.9, 420], [2.2, 180]], 0.045, { rise: 0.5, tail: 0.5 }); p.sing(t + 4.6, [[0, 620], [0.4, 480], [1, 760]], 0.025, { rise: 0.2, tail: 0.4 }) } }] },
  walrus: { loud: 0.62, calls: [{ every: [2.5, 6], play: (p, t) => { growl(p, t, 105, 1.1, 0.14, 21); p.rush(t + 1.3, 0.7, 700, 350, 0.1, { rise: 0.1 }) } }] },
  bear: { calls: [{ every: [4, 9], play: (p, t) => growl(p, t, 92, 1.7, 0.15, 27) }] },
  lion: { loud: 0.83, calls: [{ every: [5, 10], play: (p, t) => { growl(p, t, 135, 1.9, 0.14, 31); for (let i = 0; i < 3; i++) growl(p, t + 2.3 + i * 0.7, 110, 0.4, 0.09, 31) } }] },
  muskox: { calls: [{ every: [4, 9], play: (p, t) => { p.rush(t, 0.7, 500, 260, 0.14, { rise: 0.08 }); growl(p, t + 0.9, 78, 1.3, 0.13, 17) } }] },
  elk: { calls: [{ every: [4, 9], play: (p, t) => { for (let i = 0; i < 2; i++) p.sing(t + i * 1.3, [[0, 175], [0.25, 230], [0.8, 165]], 0.07, { type: 'sawtooth', band: 600, rise: 0.12, tail: 0.15 }); for (let i = 0; i < 3; i++) p.strike(t + 2.8 + i * 0.2, 900, 0.03, WOOD) } }] },
  wolves: { loud: 0.65, calls: [{ every: [6, 12], play: (p, t) => { for (const [k, hz] of [[0, 1], [0.8, 1.26], [1.7, 0.84]]) p.sing(t + k, [[0, 290 * hz], [0.6, 520 * hz], [2.6, 500 * hz], [3.5, 330 * hz]], 0.028, { type: 'triangle', rise: 0.5, tail: 0.5 }) } }] },
  /** A chimpanzee who has just seen you. */
  chimp: { calls: [{ every: [4, 8], play: (p, t) => { for (let i = 0; i < 9; i++) { p.sing(t + i * (0.36 - i * 0.02), [[0, 260 + i * 22], [0.12, 430 + i * 45], [0.2, 300 + i * 22]], 0.02 + i * 0.006, { type: 'sawtooth', band: 800 + i * 60, rise: 0.04 }) } } }] },
  /** Thousands of years ago, or behind glass in a museum. */
  dinosaur: { loud: 0.56, calls: [{ every: [5, 10], play: (p, t) => { for (const hz of [62, 87, 131]) growl(p, t, hz, 2.6, 0.09, 19); p.rush(t + 2.8, 0.4, 90, 50, 0.6, { rise: 0.02 }); p.rush(t + 3.7, 0.4, 90, 50, 0.6, { rise: 0.02 }) } }] },
  // Odds and ends
  /** Up in the air, a rope, a jump. */
  parachute: { calls: [{ every: [5, 10], play: (p, t) => { p.sing(t, [[0, 900], [1.6, 380]], 0.012, { type: 'sawtooth', band: 1300, rise: 0.4, tail: 0.1 }); p.rush(t, 1.8, 500, 1700, 0.08, { rise: 1.5 }); p.rush(t + 1.8, 0.35, 420, 180, 0.3, { rise: 0.01 }); p.rush(t + 2.2, 2.4, 600, 350, 0.04, { rise: 0.6 }) } }] },
  /** Three times, for a king or for lunch. */
  cannon: { loud: 0.62, calls: [{ every: [10, 18], play: (p, t) => { for (let i = 0; i < 2; i++) { p.rush(t + i * 2.6, 0.1, 1600, 300, 0.16, { rise: 0.003 }); p.rush(t + i * 2.6, 2.2, 130, 60, 0.5, { rise: 0.02, q: 0.5 }) } } }] },
  /** Is anybody home? It does not have to be true. */
  ghost: { loud: 1.9, calls: [{ every: [5, 10], play: (p, t) => { p.sing(t, [[0, 420], [1.1, 640], [2.4, 380]], 0.02, { shake: 5.5, rise: 0.8, tail: 0.6 }); for (let i = 0; i < 3; i++) p.strike(t + 3.2 + i * 0.35, 190, 0.09, WOOD) } }] },
  /** Steps that come up from under a bridge. */
  troll: { calls: [{ every: [5, 10], play: (p, t) => { for (let i = 0; i < 4; i++) p.rush(t + i * 0.8, 0.5, 120, 60, 0.45, { rise: 0.02 }); growl(p, t + 3.3, 70, 1.4, 0.13, 14) } }] },
  sleighbells: { loud: 3.6, calls: [{ every: [2, 4], play: (p, t) => { p.cross(t, 3); for (let i = 0; i < 9; i++) for (const hz of [2250, 2710, 3180]) p.strike(t + i * 0.3 + between(0, 0.02), hz, 0.006 * (i % 2 ? 0.6 : 1), [[1, 1, 0.16], [2.1, 0.4, 0.08]]) } }] },
} satisfies Record<string, Recipe>

export type Sounds = keyof typeof AIR
/** What can come from one spot: any of them, also a river or a cuckoo. */
export type Voices = keyof typeof NEAR | Sounds
export const airs = Object.keys(AIR) as Sounds[], voices = [...airs, ...Object.keys(NEAR)] as Voices[]


let noise: AudioBuffer | undefined
/** Five seconds, different left and right, so that it surrounds you. */
function hush(a: BaseAudioContext) {
  if (noise?.sampleRate === a.sampleRate) return noise
  noise = a.createBuffer(2, a.sampleRate * 5, a.sampleRate)
  for (let c = 0; c < 2; c++) { const d = noise.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1 }
  return noise
}

/** One sound, as it is heard from here: how loud, and how far to the left or the right. */
class Voice {
  private near: GainNode
  private far: GainNode
  private pan: StereoPannerNode
  private running: AudioScheduledSourceNode[] = []
  private calls: { call: Call; next: number }[]
  private level = 0

  constructor(private a: BaseAudioContext, private recipe: Recipe, near: AudioNode, far: AudioNode, /** It comes from one spot, so it does not wander about. */ private spot: boolean) {
    this.near = a.createGain()
    this.far = a.createGain()
    this.pan = a.createStereoPanner()
    this.near.gain.value = this.far.gain.value = 0
    this.near.connect(this.pan).connect(near)
    this.far.connect(far)
    this.calls = (recipe.calls ?? []).map((call) => ({ call, next: a.currentTime + between(0.5, 0.5 + Math.min(8, call.every[0])) }))
  }
  hear(level: number, pan: number, night: number, quiet: boolean) {
    const { a } = this, now = a.currentTime, vol = level * (this.recipe.loud ?? 1)
    this.near.gain.setTargetAtTime(vol, now, 0.35)
    this.far.gain.setTargetAtTime(vol, now, 0.35)
    this.pan.pan.setTargetAtTime(pan, now, 0.2)
    if (level > 0.02 && !this.running.length) for (const bed of this.recipe.beds ?? []) this.lay(bed)
    if (level < 0.005 && this.running.length) this.rest()
    // Whoever comes close hears it at once, or they would be gone again before it starts.
    if (this.spot && level > 0.15 && this.level <= 0.15) for (const c of this.calls) c.next = Math.min(c.next, now + between(0.1, 0.6))
    this.level = level
    if (level > 0.06) for (const c of this.calls) {
      if (now < c.next) continue
      c.next = now + between(...c.call.every)
      if (!quiet && (!c.call.when || (c.call.when === 'night') === night > 0.5)) c.call.play(new Player(a, hush(a), this.near, this.far, this.spot ? between(-0.15, 0.15) : undefined), now + 0.05)
    }
  }
  private lay({ type, hz, q = 0.7, vol, sway: [strength, pitch, seconds] = [0, 0, 1] }: Bed) {
    const { a } = this, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain()
    s.buffer = hush(a)
    s.loop = true
    f.type = type
    f.frequency.value = hz
    f.Q.value = q
    g.gain.value = vol
    s.connect(f).connect(g).connect(this.near)
    s.start(0, between(0, 5))
    this.running.push(s)
    // Two slow waves that never quite meet, so that it does not sound like a machine.
    for (const [k, share] of [[1, 0.6], [2.37, 0.4]]) for (const [to, depth, off] of [[g.gain, vol * strength, 1], [f.frequency, hz * pitch, 1.13]] as [AudioParam, number, number][]) {
      if (!depth) continue
      const o = a.createOscillator(), d = a.createGain()
      o.frequency.value = 1 / (seconds * k * off)
      d.gain.value = depth * share
      o.connect(d).connect(to)
      o.start()
      this.running.push(o)
    }
  }
  /** Nobody hears it, so it need not play. */
  rest() { for (const s of this.running.splice(0)) s.stop(this.a.currentTime + 2) }
}

/** Where the visitor is looking, and what there is. */
export interface Hearing {
  /** 0 for the starting view and 1 for as near as it gets. */
  close: number
  night: number
  /** While something plays, the background steps back. */
  plays: 'nothing' | 'show' | 'party'
  around: Around
  /** How near each spot is, from 0 to 1, and on which side. In the order they were given. */
  spots: { level: number; pan: number }[]
}

/** The air of one place, from arriving to leaving. */
export class Air {
  private near: GainNode
  private far: GainNode
  private veil: BiquadFilterNode
  private wild: { of: Wild; voice: Voice }[]
  private spots: Voice[]

  constructor(private ears: Ears, air: readonly Sounds[], nearby: readonly Voices[] = []) {
    const { a } = ears
    this.near = a.createGain()
    this.far = a.createGain()
    this.veil = a.createBiquadFilter()
    this.veil.frequency.value = 2500
    this.near.gain.value = this.far.gain.value = 0
    this.near.connect(this.veil).connect(ears.near)
    this.far.connect(ears.far)
    this.wild = air.map((name) => ({ of: AIR[name], voice: new Voice(a, AIR[name], this.near, this.far, false) }))
    this.spots = nearby.map((name) => new Voice(a, { ...AIR, ...NEAR }[name], this.near, this.far, true))
  }
  hear({ close, night, plays, around, spots }: Hearing) {
    const now = this.ears.a.currentTime, k = Math.max(-0.4, Math.min(1, close)), loud = (0.8 + 0.8 * k) * { nothing: 1, show: 0.35, party: 0 }[plays], quiet = plays !== 'nothing'
    this.near.gain.setTargetAtTime(loud, now, 0.5)
    this.far.gain.setTargetAtTime(loud, now, 0.5)
    this.veil.frequency.setTargetAtTime(2500 * 6 ** Math.max(0, k), now, 0.4) // the high notes do not carry far
    // The nearest spot comes first, and the ground around it makes room.
    const first = Math.max(0, ...spots.map((s) => s.level)), third = spots.map((s) => s.level).sort((a, b) => b - a)[2] ?? 0
    this.spots.forEach((v, i) => { const { level, pan } = spots[i]; v.hear(level < third ? 0 : level * (0.35 + 0.65 * (first ? level / first : 0)), pan, night, quiet) })
    for (const { of, voice } of this.wild) voice.hear(Math.min(1, around[of.where] / (of.full ?? 1)) * (1 - 0.55 * first), 0, night, quiet)
  }
  leave() {
    const now = this.ears.a.currentTime
    for (const g of [this.near, this.far]) g.gain.setTargetAtTime(0, now, 0.3)
    for (const v of [...this.wild.map((w) => w.voice), ...this.spots]) v.rest()
    setTimeout(() => { this.near.disconnect(); this.veil.disconnect(); this.far.disconnect() }, 2500)
  }
}
