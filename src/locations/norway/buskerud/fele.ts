// The music for the halling: a Hardanger fiddle that is bowed over an open string, as they are, feet on the grass, and in the end the whole valley with fiddles of its own.
// It is a tune of our own, in two, at a hundred to the minute. It begins in the minor, where the old ones like to be, and when the hats turn into the name the same tune stands there in the major.
import { dice, lerp } from '@/engine/ease'
import type { Sound } from '@/engine/sound'

/** Seconds per beat. The steps go by it too. */
export const B = 0.6
/** Sounds are ordered this long before they are heard, or the feet would wait for the next picture. */
const LEAD = 0.12
const hz = (n: number) => 440 * 2 ** ((n - 69) / 12), cents = (c: number) => 2 ** (c / 1200)
/** The first of two quick notes is a little longer than the second. Played straight it is an exercise. */
const lilt = (b: number) => b + ({ 25: 0.035, 50: 0.02, 75: 0.035 }[Math.round((((b % 1) + 1) % 1) * 100)] ?? 0)

type Line = [n: number, len: number, grace?: number][]
const line = (s: string): Line => s.split(/[ |]+/).map((k) => { const [n, len, g] = k.split(':'); return [+n, +len, g ? +g : undefined] })
/** Four beats each: one long, two short, and that is most of a halling. The third number is a note that is only brushed on the way in. */
const CALL = line('74:.5:77 74:.25 76:.25 | 77:.5:79 76:.25 74:.25 | 72:.5:74 72:.25 74:.25 | 76:.5:77 69:.5'), LIFT = line('74:.5:77 74:.25 76:.25 | 77:.5:79 79:.25 77:.25 | 79:.5:81 76:.25 79:.25 | 81:.5:82 81:.5')
/** Short and sharp: this is what a fiddler plays when somebody is about to jump. */
const DARE = line('81:.25:82 79:.25 77:.25 76:.25 | 77:.25:79 79:.25 81:.25 82:.25')
const NAME = line('74:.5:78 74:.25 76:.25 | 78:.5:79 76:.25 74:.25 | 73:.5:74 73:.25 74:.25 | 76:.5:78 69:.5'), REPLY = line('74:.5:78 74:.25 76:.25 | 78:.5:79 79:.25 78:.25 | 76:.25:78 74:.25 73:.25 76:.25 | 74:.5:76 74:.25')
const HOME = line('81:.5:83 78:.25 81:.25 | 79:.5:81 76:.25 79:.25 | 78:.25:79 76:.25 74:.25 73:.25 | 74:.5:76 69:.25 73:.25')
/** The second voice, a third or so away from the first. */
const UNDER: Record<number, number> = { 69: 66, 73: 69, 74: 69, 76: 73, 78: 74, 79: 76, 81: 78 }, under = (l: Line): Line => l.map(([n, len]) => [UNDER[n] ?? n, len])
/** What the strings that are plucked hold down. */
const Dm = [50, 57, 62, 65, 69], F = [53, 57, 60, 65, 69], C = [48, 55, 60, 64, 67], Am = [45, 52, 57, 60, 64], A7 = [45, 52, 55, 61, 64], D = [50, 57, 62, 66, 69], G = [43, 50, 55, 59, 67], A = [45, 52, 57, 61, 64]

function build(a: BaseAudioContext, out: AudioNode, noise: AudioBuffer) {
  const gain = (v: number, to: AudioNode) => { const g = a.createGain(); g.gain.value = v; g.connect(to); return g }
  const filter = (type: BiquadFilterType, f: number, to: AudioNode, { q = 0.7, db = 0 } = {}) => { const n = a.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; n.gain.value = db; n.connect(to); return n }
  const pan = (p: number, to: AudioNode) => { const n = a.createStereoPanner(); n.pan.value = p; n.connect(to); return n }
  const mix = gain(0.6, out)
  function tone(t: number, from: number, to: number, fall: number, len: number, vol: number, type: OscillatorType = 'sine', where: AudioNode = mix) { const o = a.createOscillator(), g = gain(0, where); o.type = type; o.frequency.setValueAtTime(from, t); if (to !== from) o.frequency.exponentialRampToValueAtTime(to, t + fall); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0008, t + len); o.connect(g); o.start(t); o.stop(t + len) }
  function wash(t: number, type: BiquadFilterType, f: number, len: number, vol: number, side = 0, q = 0.7) { const s = a.createBufferSource(), g = gain(0, pan(side, mix)); s.buffer = noise; s.loop = true; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + len); s.connect(filter(type, f, g, { q })); s.start(t, (t * 7.3) % 1.7); s.stop(t + len) }

  // ---------- fiddles ----------
  /** The wood of one fiddle, as the answer it gives to a knock: a handful of low rooms and plates, and a crowd of small ones above. No two are the same. */
  function wood(who: number) {
    const sr = a.sampleRate, ir = a.createBuffer(1, Math.floor(sr * 0.09), sr), d = ir.getChannelData(0), modes: [f: number, vol: number, q: number][] = [[278, 0.8, 16], [395, 0.4, 24], [452, 0.8, 22], [541, 0.7, 22], [690, 0.45, 26]]
    for (let i = 0; i < 46; i++) { const f = 800 * 7.2 ** ((i + dice(i, who + 3)) / 46), hill = Math.exp(-((Math.log2(f / 2500) / 0.62) ** 2)); modes.push([f, (0.3 + 0.75 * hill) * (0.4 + 1.2 * dice(i, who + 11)) * (f > 3400 ? (3400 / f) ** 2.2 : 1), 30]) }
    for (const [i, [f, vol, q]] of modes.entries()) { const w = 2 * Math.PI * f * (1 + 0.03 * (dice(who, i) - 0.5)), k = w / (2 * q), v = vol * Math.sqrt(f) * (i % 2 ? -1 : 1); for (let n = 0; n < d.length; n++) d[n] += v * Math.exp((-k * n) / sr) * Math.sin((w * n) / sr) }
    return ir
  }
  const box = (who: number, side: number, vol: number) => { const c = a.createConvolver(); c.buffer = wood(who); c.connect(filter('lowpass', 6200, gain(vol, pan(side, mix)))); return filter('highpass', 180, c) }
  const players = [{ to: box(0, -0.08, 1), off: 0, late: 0 }, { to: box(1, -0.55, 0.78), off: -6, late: 0.012 }, { to: box(2, 0.5, 0.78), off: 5, late: 0.018 }, { to: box(3, 0.8, 0.6), off: -4, late: 0.027 }, { to: box(4, -0.85, 0.6), off: 8, late: 0.023 }]
  /** One pull of the bow, over one string or two notes and more: the finger comes down while the bow goes on, and that is what makes it a fiddle and not an organ. */
  function bow(who: number, notes: [t: number, n: number][], end: number, vol = 1, bite = 1) {
    const { to, off, late } = players[who], hand = dice(notes[0][1] + who * 17, Math.round(notes[0][0] * 20)) - 0.5, slip = late * (1 + hand), s = notes[0][0] + slip, e = Math.max(s + 0.05, end + slip), o = a.createOscillator(), g = gain(0, to), pitch = (n: number) => hz(n) * cents(off + 6 * hand); o.type = 'sawtooth'
    o.frequency.setValueAtTime(pitch(notes[0][1]) * cents(-14 * bite), s); o.frequency.linearRampToValueAtTime(pitch(notes[0][1]), s + 0.03)
    for (const [t, n] of notes.slice(1)) { o.frequency.setTargetAtTime(pitch(n), t + slip, 0.006); g.gain.setTargetAtTime(vol * 0.62, t + slip - 0.012, 0.006); g.gain.setTargetAtTime(vol * 0.85, t + slip + 0.012, 0.02) }
    g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(vol, s + 0.022); g.gain.setTargetAtTime(vol * 0.74, s + 0.03, 0.06); g.gain.setTargetAtTime(0, e - 0.03, 0.016)
    const [last] = notes[notes.length - 1]; if (end - last > 0.24) { const w = a.createOscillator(), d = a.createGain(); w.frequency.value = 5.6 + 0.5 * hand; d.gain.setValueAtTime(0, s); d.gain.setValueAtTime(0, last + slip + 0.09); d.gain.linearRampToValueAtTime(11, last + slip + 0.24); w.connect(d).connect(o.detune); w.start(s); w.stop(e + 0.08) }
    o.connect(g); o.start(s); o.stop(e + 0.08)
    // The hair on the string: a scratch where it takes hold, and a little air for as long as it goes on.
    const r = a.createBufferSource(), h = gain(0, to); r.buffer = noise; r.loop = true; h.gain.setValueAtTime(0.5 * vol * bite, s); h.gain.setTargetAtTime(0.07 * vol, s + 0.008, 0.014); h.gain.setTargetAtTime(0, e - 0.03, 0.014); r.connect(filter('bandpass', 2400, h, { q: 0.5 })); r.start(s, (s * 3.7) % 1.8); r.stop(e + 0.08)
  }
  /** The strings below the others, which nobody touches. They hum by themselves when their own note goes by. */
  const hum = filter('highpass', 500, gain(0.9, pan(0.1, mix)))
  const ring = (t: number, n: number, vol = 1) => { if ([2, 4, 6, 9].includes(n % 12)) { tone(t + 0.02, hz(n), hz(n), 0, 1.1, 0.016 * vol, 'sine', hum); tone(t + 0.02, hz(n) * 2.003, hz(n) * 2.003, 0, 0.8, 0.009 * vol, 'sine', hum) } }
  /** A line of the tune. Two quick notes go on one bow, a longer one has a bow to itself and is let go early. The bow leans on the open string beside it, and hardest on the beat. */
  function play(who: number, at: (b: number) => number, l: Line, { up = 0, vol = 1, open = true } = {}) {
    let b = 0
    for (let i = 0; i < l.length; i++) {
      const [n, len, grace] = l[i], from = b, t = at(lilt(b)), m = n + up, on = b % 1 === 0, notes: [number, number][] = grace ? [[t, grace + up], [t + 0.05, m]] : [[t, m]]; b += len
      if (len < 0.5 && b % 0.5 !== 0 && l[i + 1]?.[1] < 0.5) { i++; notes.push([at(lilt(b)), l[i][0] + up]); if (!who) ring(at(lilt(b)), l[i][0] + up); b += l[i][1] }
      const end = at(lilt(b)), stop = len >= 0.5 ? lerp(t, end, 0.8) : end - 0.012, v = vol * (on ? 1 : 0.84); bow(who, notes, stop, v, on ? 1 : 0.6)
      if (open) bow(who, [[t, m >= 76 ? 69 : m >= 69 ? 62 : 57]], lerp(t, at(lilt(from + Math.min(0.5, b - from))), 0.7), v * (on ? 0.4 : 0.2), 0.3)
      if (!who) ring(t, m)
    }
  }
  /** All the strings at once, as at the end of every tune there is. */
  const chord = (t: number, notes: number[], len: number, vol = 1) => notes.forEach((n, i) => { for (const w of [0, 1 + (i % 4)]) bow(w, [[t + i * 0.02, n]], t + len, vol * (w ? 0.5 : 0.62)); ring(t, n, 1.6) })
  /** The bow shakes on the spot, louder and louder. Now it comes. */
  function shiver(t: number, len: number, from: number, to: number) { const n = Math.floor(len / 0.075); for (let i = 0; i < n; i++) { const k = i / n, s = t + i * 0.075; bow(0, [[s, from + Math.round(k * (to - from))]], s + 0.066, 0.4 + 0.5 * k, 0.6); bow(1, [[s, 69]], s + 0.066, 0.22 + 0.36 * k, 0.4); bow(2, [[s, 57]], s + 0.066, 0.22 + 0.36 * k, 0.4) } }

  // ---------- strings that are plucked ----------
  const made = new Map<number, AudioBuffer>(), hollow = filter('highpass', 120, filter('peaking', 220, filter('lowpass', 4200, gain(0.5, pan(0.3, mix))), { db: 3, q: 1 }))
  /** A string as physics has it: a handful of noise that runs round and round, and gets softer every time. */
  function string(n: number) {
    const old = made.get(n); if (old) return old
    const sr = a.sampleRate, N = Math.floor(sr / hz(n) - 0.4), buffer = a.createBuffer(1, Math.ceil(sr * 1.3), sr), d = buffer.getChannelData(0); let low = 0
    for (let i = 0; i < N; i++) { low += 0.45 * (dice(i, n) * 2 - 1 - low); d[i] = low } for (let i = N - 1; i >= Math.round(N * 0.2); i--) d[i] -= 0.8 * d[i - Math.round(N * 0.2)]
    const mean = d.slice(0, N).reduce((x, v) => x + v, 0) / N; for (let i = 0; i < N; i++) d[i] -= mean
    for (let i = N; i < d.length; i++) d[i] = 0.996 * (0.6 * d[i - N] + 0.4 * (i > N ? d[i - N - 1] : 0)); let top = 0; for (const v of d) top = Math.max(top, Math.abs(v)); for (let i = 0; i < d.length; i++) d[i] /= top
    made.set(n, buffer); return buffer
  }
  const strum = (t: number, notes: number[], len: number, vol = 1, down = true) => (down ? notes : [...notes].reverse()).forEach((n, i) => { const s = a.createBufferSource(), g = gain(0, hollow), at = t + i * 0.009; s.buffer = string(n); g.gain.setValueAtTime(0.42 * vol, at); g.gain.setTargetAtTime(0, at + len, 0.03); s.connect(g); s.start(at); s.stop(at + len + 0.2) })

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
  return { bow, play, chord, shiver, strum, heel, feet, claps, bass, hei }
}
type Band = ReturnType<typeof build>
type Bar = (band: Band, at: (beat: number) => number) => void

/** Heel on the beat, toe after it. */
const foot = (g: Band, at: (b: number) => number, beats: number, vol: number) => { for (let b = 0; b < beats; b++) { g.heel(at(b), (b % 2 ? 0.75 : 1) * vol, -0.1); g.heel(at(lilt(b + 0.5)), 0.38 * vol, 0.15) } }
/** One chord for each beat: the bass on it, the plucked strings after it. */
const band = (g: Band, at: (b: number) => number, chords: number[][], vol: number) => chords.forEach((c, b) => { g.bass(at(b), c[0] - 12, 0.4, vol); g.strum(at(b), c.slice(0, 3), 0.16, 0.5 * vol); g.strum(at(lilt(b + 0.5)), c.slice(1), 0.13, 0.95 * vol, false) })
/** The whole valley. */
const all = (tune: Line, chords: number[][], shout: number[] = []): Bar => (g, at) => {
  g.play(0, at, tune, { vol: 1.05 }); g.play(1, at, tune, { up: -12, vol: 0.85 }); g.play(2, at, under(tune), { vol: 0.7, open: false }); g.play(3, at, tune, { vol: 0.75, open: false }); g.play(4, at, under(tune), { up: -12, vol: 0.6, open: false }); band(g, at, chords, 1)
  chords.forEach((c, b) => { g.feet(at(b), b % 2 ? 0.8 : 1); g.bass(at(lilt(b + 0.5)), c[0] - 5, 0.22, 0.5); g.claps(at(lilt(b + 0.5)), b % 2 ? 1 : 0.75) })
  for (const b of shout) g.hei(at(b), 0.8)
}
/** What is played from which beat. The kicks are on the fourth, the eighth and the twelfth, and on the fourteenth all the hats come down. */
const SONG: [from: number, bar: Bar][] = [
  [0, (g, at) => { g.play(0, at, CALL); foot(g, at, 4, 0.75) }],
  [4, (g, at) => { g.play(0, at, LIFT, { vol: 1.05 }); g.play(1, at, LIFT, { up: -12, vol: 0.7 }); foot(g, at, 4, 1); band(g, at, [Dm, F, C, Am], 0.75); for (const b of [0, 1, 2, 3]) g.claps(at(lilt(b + 0.5)), 0.4); g.hei(at(1), 0.55, 0.22, 4) }],
  [8, (g, at) => { for (const w of [0, 1, 2]) g.play(w, at, DARE, { up: w === 1 ? -12 : 0, vol: w ? 0.75 : 1.05 }); band(g, at, [Dm, A7], 0.9); for (const b of [0, 1]) { g.feet(at(b), 0.8); g.claps(at(lilt(b + 0.5)), 0.6) } g.hei(at(1), 0.7) }],
  // They stop dancing and look up. Only the bow is still at it, until he is off.
  [10, (g, at) => { g.shiver(at(0), 1.92 * B, 81, 85); g.heel(at(0), 0.9); for (let i = 0; i < 8; i++) g.heel(at(0.95 + i * 0.125), 0.25 + 0.09 * i, 0.3 * (i % 2) - 0.15) }],
  // Everything holds its breath on the fifth, with all the hats in the air.
  [12, (g, at) => { g.chord(at(0), [57, 64, 69, 76, 81], 1.05, 1); g.strum(at(0), A7, 0.9, 1.2); g.feet(at(0), 1.4); g.bass(at(0), 33, 1, 1.3); g.hei(at(0.4), 0.9, 0.5, 8); for (let i = 0; i < 6; i++) g.feet(at(1.25 + i * 0.125), 0.25 + 0.1 * i) }],
  [14, (g, at) => { g.chord(at(0), [62, 69, 74, 78], 0.4, 0.8); g.strum(at(0), D, 0.5, 1.3); g.feet(at(0), 1.3); g.feet(at(1), 0.7); all(NAME, [D, D, A, A], [1, 3])(g, at) }], [18, all(REPLY, [D, G, A, D], [1])],
  // The others have stopped. One of them has not noticed.
  [21.75, (g, at) => { for (const [b, n, len] of [[0, 69, 0.13], [0.27, 74, 0.13], [0.55, 75, 0.34]]) g.bow(3, [[at(b), n]], at(b) + len, 1.3) }],
  [25.5, (g, at) => g.bow(0, [[at(0), 78], [at(0.25), 79]], at(0.48), 0.9)],
  [26, (g, at) => { g.chord(at(0), [62, 69, 74, 81], 0.4, 0.8); g.feet(at(0), 1.3); g.hei(at(0.04), 1, 0.26, 8); all(HOME, [D, G, A, D], [2])(g, at) }],
  [30, (g, at) => { g.chord(at(0), [50, 57, 62, 69, 74, 78], 0.55, 1); g.strum(at(0), D, 0.7, 1.4); g.feet(at(0), 1.4); g.bass(at(0), 38, 0.8, 1.3); g.claps(at(0), 1.2); g.hei(at(0.02), 1, 0.3, 8) }],
]

const bands = new WeakMap<AudioNode, { band: Band; zero: number }>()
/** The music as cues for a show whose first beat is at `one`. */
export const music = (sound: Sound, one: number): [number, () => void][] => SONG.map(([from, bar]) => { const at = one + from * B; return [Math.max(0, at - LEAD), () => sound.patch((a, out, noise) => {
  let b = bands.get(out); if (!b) bands.set(out, (b = { band: build(a, out, noise), zero: -9 }))
  // The clock of the sound is the better one. Follow the show only when the two have really drifted apart.
  const now = a.currentTime + Math.min(at, LEAD) - at; if (Math.abs(now - b.zero) > 0.06) b.zero = now
  const zero = b.zero; bar(b.band, (k) => Math.max(a.currentTime, zero + at + k * B))
})] })
