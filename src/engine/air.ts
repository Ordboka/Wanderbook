// What a place sounds like when nothing happens: waves, wind, a tram around the corner. Made here, like every other sound.
// A scene lists its own next to its `view`: `air: ['waves', 'gulls']`. Similar places share them.

/** Where the sounds go: straight to the ear, and into the room around it. */
export interface Ears { a: BaseAudioContext; near: AudioNode; far: AudioNode }
/** Noise that never stops. `sway` is how far its strength and its pitch wander (0 to 1), and over how many seconds. */
interface Bed { type: BiquadFilterType; hz: number; q?: number; vol: number; sway?: [strength: number, pitch: number, seconds: number] }
/** Something that is heard now and then: at `t`, with so many seconds of silence before the next one. */
interface Call { every: [number, number]; when?: 'day' | 'night'; play(p: Player, t: number): void }
interface Recipe { beds?: Bed[]; calls?: Call[] }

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

/** Everything there is to hear. Volumes are for somebody who has zoomed all the way in. */
const AIR = {
  // Water
  /** Open sea: one wave after the other. */
  waves: { beds: [{ type: 'lowpass', hz: 520, vol: 0.05, sway: [0.35, 0.2, 11] }], calls: [{ every: [3.5, 7], play: (p, t) => { const k = between(0.6, 1), long = between(4, 6); p.rush(t, long, 500, 1500, 0.05 * k, { rise: long * 0.35, q: 0.4 }); p.rush(t + long * 0.3, long * 0.8, 3200, 1900, 0.018 * k, { q: 0.4 }) } }] },
  /** Still water against a quay, a boat or a beach by a lake. */
  lapping: { beds: [{ type: 'bandpass', hz: 420, q: 0.6, vol: 0.022, sway: [0.4, 0.25, 6] }], calls: [{ every: [0.7, 2.6], play: (p, t) => { for (let i = 0, n = pick([1, 2, 3]); i < n; i++) { const hz = between(350, 800); p.rush(t + i * between(0.14, 0.3), between(0.2, 0.4), hz, hz * 1.7, between(0.07, 0.16), { q: 2.5 }) } } }] },
  river: { beds: [{ type: 'bandpass', hz: 750, q: 0.5, vol: 0.032, sway: [0.15, 0.12, 5] }, { type: 'bandpass', hz: 2300, q: 0.7, vol: 0.012, sway: [0.3, 0.2, 3.1] }] },
  waterfall: { beds: [{ type: 'lowpass', hz: 700, vol: 0.05, sway: [0.12, 0.1, 9] }, { type: 'bandpass', hz: 1900, q: 0.4, vol: 0.022, sway: [0.15, 0.1, 6] }] },
  rain: { beds: [{ type: 'highpass', hz: 3600, vol: 0.013, sway: [0.25, 0.1, 13] }, { type: 'bandpass', hz: 1100, q: 0.4, vol: 0.014, sway: [0.2, 0.1, 8] }], calls: [{ every: [0.15, 0.9], play: (p, t) => { const hz = between(900, 2600); p.sing(t, [[0, hz], [0.03, hz * 1.5]], between(0.004, 0.012), { rise: 0.003, tail: 0.03 }) } }] },
  // Weather and trees
  wind: { beds: [{ type: 'bandpass', hz: 480, q: 0.9, vol: 0.045, sway: [0.6, 0.4, 9] }] },
  /** High up or far north, where nothing stops it. */
  gale: { beds: [{ type: 'bandpass', hz: 420, q: 0.8, vol: 0.055, sway: [0.5, 0.4, 8] }, { type: 'bandpass', hz: 950, q: 9, vol: 0.03, sway: [0.8, 0.3, 6.3] }] },
  leaves: { beds: [{ type: 'bandpass', hz: 3400, q: 0.5, vol: 0.014, sway: [0.7, 0.15, 7] }, { type: 'bandpass', hz: 700, q: 0.6, vol: 0.014, sway: [0.6, 0.2, 10] }] },
  // Birds and other animals
  gulls: { calls: [{ every: [7, 20], play: gull }] },
  birds: { calls: [{ every: [3, 9], when: 'day', play: (p, t) => pick([warbler, chaffinch, tit, blackbird])(p, t) }] },
  /** The bird that sings furthest north. */
  warbler: { calls: [{ every: [6, 15], when: 'day', play: warbler }] },
  cuckoo: { calls: [{ every: [25, 60], when: 'day', play: (p, t) => { for (let i = 0, n = pick([5, 7, 9]); i < n; i++) { p.sing(t + i * 1.15, [[0, 640], [0.1, 670], [0.14, 650]], 0.03, { type: 'triangle' }); p.sing(t + i * 1.15 + 0.32, [[0, 530], [0.2, 520]], 0.03, { type: 'triangle' }) } } }] },
  /** A golden plover, alone on the bare mountain. */
  plover: { calls: [{ every: [12, 28], when: 'day', play: (p, t) => { for (let i = 0, n = pick([1, 2, 3]); i < n; i++) p.sing(t + i * 2.6, [[0, 1900], [0.12, 2250], [0.55, 1980]], 0.018, { rise: 0.08, tail: 0.12 }) } }] },
  lark: { calls: [{ every: [6, 14], when: 'day', play: (p, t) => { const notes: [number, number, number][] = []; for (let at = 0; at < 9;) { const hz = between(2800, 6000), dur = between(0.03, 0.07); for (let i = 0, n = pick([1, 2, 3, 5]); i < n; i++, at += dur + 0.025) notes.push([at, hz, dur]) } p.chatter(t, notes, 0.008) } }] },
  /** A black-throated diver on a lake in the forest. */
  diver: { calls: [{ every: [22, 50], play: (p, t) => { for (let i = 0; i < 3; i++) { p.sing(t + i * 1.7, [[0, 560], [0.18, 540]], 0.025, { type: 'triangle', rise: 0.05 }); p.sing(t + i * 1.7 + 0.32, [[0, 620], [0.45, 760], [0.7, 1180], [0.95, 1120]], 0.04, { type: 'triangle', rise: 0.1, tail: 0.15 }) } } }] },
  owl: { calls: [{ every: [16, 35], when: 'night', play: (p, t) => { p.sing(t, [[0, 760], [0.25, 830], [0.9, 740]], 0.035, { rise: 0.15, tail: 0.15 }); p.sing(t + 3.4, [[0, 740], [0.12, 730]], 0.018); p.sing(t + 4, [[0, 760], [0.6, 840], [1.5, 730]], 0.035, { rise: 0.3, tail: 0.2, shake: 13 }) } }] },
  crickets: { calls: [{ every: [0.6, 2.5], when: 'night', play: (p, t) => { const notes: [number, number, number][] = []; for (let i = 0; i < 6; i++) for (let k = 0; k < 3; k++) notes.push([i * 0.32 + k * 0.045, 4600, 0.035]); p.chatter(t, notes, 0.006) } }] },
  /** It has no voice, so it claps its beak. */
  stork: { calls: [{ every: [18, 40], when: 'day', play: (p, t) => { let at = 0; for (let i = 0; i < 26; i++) { p.strike(t + at, between(1050, 1200), 0.035 * Math.min(1, (i + 4) / 12), [[1, 1, 0.05], [2.7, 0.5, 0.03]]); at += 0.13 - 0.05 * Math.sin((i / 26) * 3) } } }] },
  cranes: { calls: [{ every: [8, 20], when: 'day', play: (p, t) => { for (let i = 0, n = pick([2, 3]); i < n; i++) p.sing(t + i * 0.95, [[0, 560], [0.1, 760], [0.55, 700]], 0.04, { type: 'sawtooth', band: 1300, shake: 27, rise: 0.05, tail: 0.12 }) } }] },
  /** Cows, sheep, goats or reindeer with a bell around the neck. */
  bells: { calls: [{ every: [1.5, 6], play: (p, t) => { const hz = pick([470, 560, 640, 790]); for (let i = 0, n = pick([1, 2, 2, 3]); i < n; i++) p.strike(t + i * between(0.3, 0.5), hz, between(0.012, 0.03), [[1, 1, 0.35], [1.51, 0.7, 0.25], [2.67, 0.5, 0.15], [4.1, 0.25, 0.08]]) } }] },
  // People
  /** Streets a little way off. */
  town: { beds: [{ type: 'lowpass', hz: 330, vol: 0.05, sway: [0.3, 0.2, 12] }], calls: [{ every: [5, 14], play: (p, t) => { const dur = between(4, 6); p.cross(t, dur); p.rush(t, dur, 420, 330, between(0.03, 0.06), { rise: dur * 0.45, q: 0.6 }) } }] },
  /** Twice on the bell, and off it goes. */
  tram: { calls: [{ every: [14, 34], play: (p, t) => { p.cross(t, 6); p.strike(t, 1180, 0.015, GONG); p.strike(t + 0.3, 1180, 0.018, GONG); p.rush(t + 0.6, 5, 300, 900, 0.035, { q: 1.2 }) } }] },
  church: { calls: [{ every: [45, 100], play: (p, t) => { for (let i = 0, n = pick([3, 4, 5]); i < n; i++) p.strike(t + i * 2.1, 392, 0.018, BELL) } }] },
  /** Ropes against the masts of sailing boats. */
  masts: { calls: [{ every: [2, 7], play: (p, t) => { const hz = between(2100, 3300); for (let i = 0, n = pick([2, 3, 4, 6]), at = 0; i < n; i++, at += between(0.12, 0.35)) p.strike(t + at, hz * between(0.99, 1.01), between(0.004, 0.011), [[1, 1, 0.25], [2.3, 0.4, 0.12]]) } }] },
  /** A big ship that leaves. */
  horn: { calls: [{ every: [50, 120], play: (p, t) => { p.sing(t, [[0, 138], [2.4, 138]], 0.03, { type: 'sawtooth', band: 380, rise: 0.25, tail: 0.5 }); p.sing(t, [[0, 174], [2.4, 174]], 0.025, { type: 'sawtooth', band: 420, rise: 0.25, tail: 0.5 }) } }] },
  /** A snekke, the small wooden motor boat of the south coast: tonk, tonk, tonk. */
  snekke: { calls: [{ every: [16, 36], play: (p, t) => { p.cross(t, 12); for (let i = 0; i < 34; i++) { const k = Math.sin(((i + 1) / 35) * Math.PI); p.sing(t + i * 0.35, [[0, 260], [0.07, 140]], 0.03 * k, { type: 'triangle', rise: 0.005, tail: 0.04 }); p.rush(t + i * 0.35, 0.1, 900, 500, 0.06 * k, { rise: 0.005 }) } } }] },
} satisfies Record<string, Recipe>
export type Sounds = keyof typeof AIR
export const airs = Object.keys(AIR) as Sounds[]

let noise: AudioBuffer | undefined
/** Five seconds, different left and right, so that it surrounds you. */
function hush(a: BaseAudioContext) {
  if (noise?.sampleRate === a.sampleRate) return noise
  noise = a.createBuffer(2, a.sampleRate * 5, a.sampleRate)
  for (let c = 0; c < 2; c++) { const d = noise.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1 }
  return noise
}

/** The air of one place, from arriving to leaving. */
export class Air {
  private near: GainNode
  private far: GainNode
  private veil: BiquadFilterNode
  private running: AudioScheduledSourceNode[] = []
  private calls: { call: Call; next: number }[] = []

  constructor(private ears: Ears, names: readonly Sounds[]) {
    const { a } = ears, list: Recipe[] = names.map((n) => AIR[n])
    this.near = a.createGain()
    this.far = a.createGain()
    this.veil = a.createBiquadFilter()
    this.veil.frequency.value = 2500
    this.near.gain.value = this.far.gain.value = 0
    this.near.connect(this.veil).connect(ears.near)
    this.far.connect(ears.far)
    for (const bed of list.flatMap((r) => r.beds ?? [])) this.lay(bed)
    // The first of each comes soon, or nobody would know that it is there.
    this.calls = list.flatMap((r) => r.calls ?? []).map((call) => ({ call, next: a.currentTime + between(1, 1 + Math.min(8, call.every[0])) }))
  }
  private lay({ type, hz, q = 0.7, vol, sway: [strength, pitch, seconds] = [0, 0, 1] }: Bed) {
    const { a } = this.ears, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain()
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
  /** Every frame. `close` is 0 for the starting view and 1 for as near as it gets. While something `plays`, the background steps back. */
  hear(close: number, night: number, plays: 'nothing' | 'show' | 'party' = 'nothing') {
    const { a } = this.ears, now = a.currentTime, k = Math.max(-0.4, Math.min(1, close)), loud = (0.8 + 0.8 * k) * { nothing: 1, show: 0.35, party: 0 }[plays]
    this.near.gain.setTargetAtTime(loud, now, 0.7)
    this.far.gain.setTargetAtTime(loud, now, 0.7)
    this.veil.frequency.setTargetAtTime(2500 * 6 ** Math.max(0, k), now, 0.4) // the high notes do not carry far
    for (const c of this.calls) {
      if (now < c.next) continue
      c.next = now + between(...c.call.every)
      if (plays === 'nothing' && (!c.call.when || (c.call.when === 'night') === night > 0.5)) c.call.play(new Player(a, hush(a), this.near, this.far), now + 0.05)
    }
  }
  leave() {
    const { a } = this.ears, now = a.currentTime
    for (const g of [this.near, this.far]) g.gain.setTargetAtTime(0, now, 0.3)
    for (const s of this.running) s.stop(now + 2)
    setTimeout(() => { this.near.disconnect(); this.veil.disconnect(); this.far.disconnect() }, 2500)
  }
}
