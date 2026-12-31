// The music for the halling: a Hardanger fiddle that is bowed over an open string, as they are, feet on the grass, and in the end the whole valley with fiddles of its own.
// It is a tune of our own, in two, at a hundred to the minute, with the raised fourth that the old fiddlers liked.
import { dice } from '@/engine/ease'
import type { Sound } from '@/engine/sound'

/** Seconds per beat. The steps go by it too. */
export const B = 0.6
/** Sounds are ordered this long before they are heard, or the feet would wait for the next picture. */
const LEAD = 0.12
const hz = (n: number) => 440 * 2 ** ((n - 69) / 12), cents = (c: number) => 2 ** (c / 1200)
/** The first of two quick notes is a little longer than the second. Played straight it is an exercise. */
const lilt = (b: number) => b + ({ 25: 0.035, 50: 0.02, 75: 0.035 }[Math.round((((b % 1) + 1) % 1) * 100)] ?? 0)

type Line = [n: number, len: number, grace?: number][]
const line = (s: string): Line => s.split(/[ |]+/).map((k) => { const [n, len, g] = k.split(':'); return [n === 'r' ? 0 : +n, +len, g ? +g : undefined] })
/** Four beats each. The third number is a note that is only brushed on the way in. */
const CALL = line('74:.5:76 78:.25 81:.25 | 83:.25 81:.25 80:.25 81:.25 | 78:.5:79 76:.25 78:.25 | 74:.5:76 69:.5'), LIFT = line('74:.5:76 78:.25 81:.25 | 83:.25 81:.25 80:.25 81:.25 | 86:.5 85:.25 83:.25 | 81:.5:83 81:.5')
const HIGH = line('86:.5:88 85:.25 83:.25 | 81:.25 83:.25 81:.25 78:.25 | 79:.25 78:.25 76:.25 73:.25 | 74:.5:76 74:.5'), LAST = line('74:.5:76 78:.25 81:.25 | 83:.25 81:.25 80:.25 81:.25 | 79:.25 78:.25 76:.25 73:.25 | 74:.75:76')
/** Short and sharp: this is what a fiddler plays when somebody is about to jump. */
const DARE = line('81:.25:83 80:.25 81:.25 83:.25 | 85:.25:86 83:.25 85:.25 86:.25')

function build(a: BaseAudioContext, out: AudioNode, noise: AudioBuffer) {
  const gain = (v: number, to: AudioNode) => { const g = a.createGain(); g.gain.value = v; g.connect(to); return g }
  const filter = (type: BiquadFilterType, f: number, to: AudioNode, { q = 0.7, db = 0 } = {}) => { const n = a.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; n.gain.value = db; n.connect(to); return n }
  const pan = (p: number, to: AudioNode) => { const n = a.createStereoPanner(); n.pan.value = p; n.connect(to); return n }
  const mix = gain(0.68, out)
  function tone(t: number, from: number, to: number, fall: number, len: number, vol: number, type: OscillatorType = 'sine', where: AudioNode = mix) { const o = a.createOscillator(), g = gain(0, where); o.type = type; o.frequency.setValueAtTime(from, t); if (to !== from) o.frequency.exponentialRampToValueAtTime(to, t + fall); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0008, t + len); o.connect(g); o.start(t); o.stop(t + len) }
  function wash(t: number, type: BiquadFilterType, f: number, len: number, vol: number, side = 0, q = 0.7) { const s = a.createBufferSource(), g = gain(0, pan(side, mix)); s.buffer = noise; s.loop = true; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + len); s.connect(filter(type, f, g, { q })); s.start(t, (t * 7.3) % 1.7); s.stop(t + len) }

  // ---------- fiddles ----------
  /** The wood of one fiddle: what makes a sawtooth sound like a box with a bridge on it. */
  const box = (side: number, vol: number, bright = 1) => filter('highpass', 210, filter('peaking', 285, filter('peaking', 470, filter('peaking', 1050, filter('peaking', 2500 * bright, filter('lowpass', 3300 * bright, filter('lowpass', 5600, gain(vol, pan(side, mix))), { q: 0.5 }), { db: 5, q: 1.2 }), { db: -4, q: 1 }), { db: 5, q: 1.6 }), { db: 5, q: 2 }))
  const players = [{ to: box(-0.08, 0.2), off: 0, late: 0 }, { to: box(-0.55, 0.15, 0.92), off: -7, late: 0.012 }, { to: box(0.5, 0.15, 1.06), off: 6, late: 0.018 }, { to: box(0.8, 0.12, 0.96), off: -4, late: 0.027 }, { to: box(-0.85, 0.12, 1.02), off: 9, late: 0.023 }]
  /** One pull of the bow. It bites first, then it sings, and the finger only starts to shake when there is time for it. */
  function bow(who: number, t: number, n: number, len: number, vol = 1, bite = 1) {
    const { to, off, late } = players[who], hand = dice(n + who * 17, Math.round(t * 20)) - 0.5, s = t + late * (1 + hand), o = a.createOscillator(), g = gain(0, to), f = hz(n) * cents(off + 7 * hand); o.type = 'sawtooth'
    o.frequency.setValueAtTime(f * cents(-18 * bite), s); o.frequency.exponentialRampToValueAtTime(f, s + 0.035)
    g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(vol, s + 0.014); g.gain.linearRampToValueAtTime(vol * 0.7, s + 0.07); g.gain.linearRampToValueAtTime(vol * 0.62, s + Math.max(0.075, len - 0.02)); g.gain.linearRampToValueAtTime(0, s + Math.max(0.08, len) + 0.028)
    if (len > 0.26) { const w = a.createOscillator(), d = a.createGain(); w.frequency.value = 5.8; d.gain.setValueAtTime(0, s + 0.1); d.gain.linearRampToValueAtTime(f * 0.005, s + 0.24); w.connect(d).connect(o.frequency); w.start(s); w.stop(s + len + 0.05) }
    o.connect(g); o.start(s); o.stop(s + len + 0.05)
    if (bite > 0.4) { const r = a.createBufferSource(), h = gain(0, to); r.buffer = noise; h.gain.setValueAtTime(0.22 * vol * bite, s); h.gain.exponentialRampToValueAtTime(0.001, s + 0.045); r.connect(filter('bandpass', 3000, h, { q: 0.8 })); r.start(s, (s * 3.7) % 1.8); r.stop(s + 0.05) }
  }
  /** The strings below the others, which nobody touches. They hum by themselves when their own note goes by. */
  const hum = filter('highpass', 500, gain(0.9, pan(0.1, mix)))
  const ring = (t: number, n: number, vol = 1) => { if ([2, 4, 6, 9].includes(n % 12)) { tone(t + 0.02, hz(n), hz(n), 0, 1.1, 0.016 * vol, 'sine', hum); tone(t + 0.02, hz(n) * 2.003, hz(n) * 2.003, 0, 0.8, 0.009 * vol, 'sine', hum) } }
  /** A line of the tune. The bow leans on the open string next to the one that is played, and hardest on the beat. */
  function play(who: number, at: (b: number) => number, l: Line, { up = 0, vol = 1, open = true } = {}) {
    let b = 0
    for (const [n, len, grace] of l) {
      if (n) {
        const t = at(lilt(b)), long = at(lilt(b + len)) - t, m = n + up, on = b % 1 === 0, v = vol * (on ? 1 : len >= 0.5 ? 0.92 : b % 0.5 === 0 ? 0.8 : 0.7), short = len >= 0.5 ? long * 0.8 : long * 0.96
        if (grace) { bow(who, t, grace + up, 0.045, v * 0.75, 1); bow(who, t + 0.05, m, short - 0.05, v, 0.2) } else bow(who, t, m, short, v, on || len >= 0.5 ? 1 : 0.35)
        if (open) bow(who, t, m >= 76 ? 69 : m >= 69 ? 62 : 57, short, v * (on ? 0.36 : 0.22), 0.3)
        if (!who) ring(t, m)
      }
      b += len
    }
  }
  /** All the strings at once, as at the end of every tune there is. */
  const chord = (t: number, notes: number[], len: number, vol = 1) => notes.forEach((n, i) => { for (const w of [0, 1 + (i % 4)]) bow(w, t + i * 0.022, n, len - i * 0.022, vol * (w ? 0.6 : 0.8)); ring(t, n, 1.6) })
  /** The bow shakes on the spot, louder and louder. Now it comes. */
  function shiver(t: number, len: number, from: number) { const n = Math.floor(len / 0.075); for (let i = 0; i < n; i++) { const k = i / n, m = from + Math.floor(k * 4.99) * 1; bow(0, t + i * 0.075, m, 0.062, 0.45 + 0.6 * k, 0.5); bow(1, t + i * 0.075, 69, 0.062, 0.25 + 0.4 * k, 0.3); bow(2, t + i * 0.075, 62, 0.062, 0.25 + 0.4 * k, 0.3) } }

  // ---------- feet, hands and throats ----------
  /** One heel on the ground. */
  const heel = (t: number, vol = 1, side = 0) => { tone(t, 135, 62, 0.05, 0.17, 0.5 * vol); wash(t, 'bandpass', 430, 0.055, 0.42 * vol, side, 0.9) }
  /** Everybody's, and they are not quite together. */
  const feet = (t: number, vol = 1) => { tone(t, 98, 44, 0.08, 0.3, 0.62 * vol); for (let i = 0; i < 5; i++) wash(t + i * 0.009, 'bandpass', 300 + i * 90, 0.07, 0.2 * vol, 0.4 * i - 0.8, 0.8) }
  const claps = (t: number, vol = 1) => { for (let i = 0; i < 6; i++) wash(t + ((i * 5) % 6) * 0.006, 'bandpass', 1150 + i * 170, i === 5 ? 0.1 : 0.03, 0.2 * vol, 0.3 * i - 0.75, 1.2) }
  /** A bass with three strings, plucked. */
  const bass = (t: number, n: number, len: number, vol = 1) => { tone(t, hz(n), hz(n), 0, len, 0.34 * vol, 'triangle'); tone(t, hz(n) * 2, hz(n) * 2, 0, len * 0.5, 0.09 * vol); wash(t, 'bandpass', 700, 0.02, 0.12 * vol) }
  /** “Hei!”, from people who have been dancing for a while. */
  function hei(t: number, vol = 1, len = 0.26, many = 6) {
    const all = gain(0, mix), throat = gain(1, a.createGain()), mouth = ([[560, 340, 1, 6], [1850, 2200, 0.7, 9], [2600, 2900, 0.45, 9]] as const).map(([from, to, v, q]) => { const f = filter('bandpass', from, gain(v, all), { q }); f.frequency.setValueAtTime(from, t + len * 0.45); f.frequency.exponentialRampToValueAtTime(to, t + len); return f })
    for (const f of mouth) throat.connect(f); all.gain.setValueAtTime(0, t - 0.02); all.gain.linearRampToValueAtTime(1.15 * vol, t + 0.02); all.gain.setValueAtTime(1.15 * vol, t + len * 0.6); all.gain.exponentialRampToValueAtTime(0.001, t + len + 0.12)
    for (const [i, f] of [122, 238, 158, 281, 141, 212, 176, 254].slice(0, many).entries()) { const o = a.createOscillator(), s = t + ((i * 5) % 6) * 0.006; o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 0.92, s); o.frequency.linearRampToValueAtTime(f * 1.18, s + 0.08); o.frequency.linearRampToValueAtTime(f * 0.84, t + len + 0.1); const g = gain(0, throat); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(1.6 / many, s + 0.02); o.connect(g); o.start(s); o.stop(t + len + 0.13) }
    wash(t - 0.02, 'bandpass', 1900, 0.07, 0.25 * vol)
  }
  return { bow, play, chord, shiver, heel, feet, claps, bass, hei }
}
type Band = ReturnType<typeof build>
type Bar = (band: Band, at: (beat: number) => number) => void

/** Heel on the beat, toe after it. */
const foot = (g: Band, at: (b: number) => number, beats: number, vol: number) => { for (let b = 0; b < beats; b++) { g.heel(at(b), (b % 2 ? 0.75 : 1) * vol, -0.1); g.heel(at(lilt(b + 0.5)), 0.38 * vol, 0.15) } }
/** The whole valley. */
const all = (tune: Line, low: number[], shout: number[] = []): Bar => (g, at) => {
  g.play(0, at, tune, { vol: 1.1 }); g.play(1, at, tune, { up: -12, vol: 0.95 }); g.play(2, at, tune, { vol: 0.85, open: false }); g.play(3, at, tune, { up: -12, vol: 0.8 }); g.play(4, at, tune, { vol: 0.75, open: false })
  low.forEach((n, b) => { g.feet(at(b), b % 2 ? 0.8 : 1); g.bass(at(b), n, 0.42); g.bass(at(lilt(b + 0.5)), n + (n > 40 ? -5 : 7), 0.24, 0.6); g.claps(at(lilt(b + 0.5)), b % 2 ? 1 : 0.75) })
  for (const b of shout) g.hei(at(b), 0.8)
}
/** What is played from which beat. The kicks are on the fourth, the eighth and the twelfth. */
const SONG: [from: number, bar: Bar][] = [
  [0, (g, at) => { g.play(0, at, CALL); foot(g, at, 4, 0.75) }],
  [4, (g, at) => { g.play(0, at, LIFT, { vol: 1.05 }); g.play(1, at, LIFT, { up: -12, vol: 0.8 }); foot(g, at, 4, 1); for (const b of [0, 1, 2, 3]) { g.bass(at(b), [38, 38, 43, 45][b], 0.4, 0.75); g.claps(at(lilt(b + 0.5)), 0.4) } g.hei(at(1), 0.55, 0.22, 4) }],
  [8, (g, at) => { for (const w of [0, 1, 2]) g.play(w, at, DARE, { up: w === 1 ? -12 : 0, vol: w ? 0.85 : 1.1 }); for (const b of [0, 1]) { g.feet(at(b), 0.8); g.bass(at(b), b ? 45 : 38, 0.4, 0.9); g.claps(at(lilt(b + 0.5)), 0.6) } g.hei(at(1), 0.7) }],
  // They stop dancing and look up. Only the bow is still at it, until he is off.
  [10, (g, at) => { g.shiver(at(0), 0.8 * B, 81); g.heel(at(0), 0.9); g.shiver(at(0.8), 1.12 * B, 83); for (let i = 0; i < 8; i++) g.heel(at(0.95 + i * 0.125), 0.25 + 0.09 * i, 0.3 * (i % 2) - 0.15) }],
  [12, (g, at) => { g.chord(at(0), [57, 62, 69, 78], 0.7, 1.1); g.feet(at(0), 1.4); g.bass(at(0), 38, 1.1, 1.3); g.hei(at(0.45), 1, 0.5, 8) }],
  [13.5, (g, at) => { for (const [i, n] of [81, 83].entries()) for (const w of [0, 1, 2]) g.bow(w, at(lilt(i * 0.25)), n - (w === 1 ? 12 : 0), 0.14, 0.9); g.feet(at(0), 0.6); g.feet(at(0.25), 0.8) }],
  [14, all(CALL, [38, 38, 43, 45], [3])], [18, all(HIGH, [38, 43, 45, 38], [1, 3])], [22, all(LAST, [38, 38, 45, 38], [1])],
  // The others have stopped. One of them has not noticed.
  [25.75, (g, at) => { g.bow(3, at(0), 69, 0.12, 1.2); g.bow(3, at(0.27), 74, 0.12, 1); g.bow(3, at(0.55), 77, 0.3, 0.7) }],
  [29.5, (g, at) => { for (const [i, n] of [78, 79].entries()) g.bow(0, at(i * 0.25), n, 0.13, 0.9) }],
  [30, (g, at) => { g.chord(at(0), [57, 62, 69, 74, 81], 0.32, 1.15); g.feet(at(0), 1.3); g.bass(at(0), 38, 0.5, 1.2); g.hei(at(0.04), 1, 0.26, 8); g.chord(at(0.75), [62, 69, 78, 86], 0.62, 1.1); g.feet(at(0.75), 1.3); g.bass(at(0.75), 38, 0.8, 1.2); g.claps(at(0.75), 1.1) }],
]

const bands = new WeakMap<AudioNode, { band: Band; zero: number }>()
/** The music as cues for a show whose first beat is at `one`. */
export const music = (sound: Sound, one: number): [number, () => void][] => SONG.map(([from, bar]) => { const at = one + from * B; return [Math.max(0, at - LEAD), () => sound.patch((a, out, noise) => {
  let b = bands.get(out); if (!b) bands.set(out, (b = { band: build(a, out, noise), zero: -9 }))
  // The clock of the sound is the better one. Follow the show only when the two have really drifted apart.
  const now = a.currentTime + Math.min(at, LEAD) - at; if (Math.abs(now - b.zero) > 0.06) b.zero = now
  const zero = b.zero; bar(b.band, (k) => Math.max(a.currentTime, zero + at + k * B))
})] })
