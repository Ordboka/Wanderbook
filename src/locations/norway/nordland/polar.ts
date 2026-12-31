// The music for the sun that sinks: a voice that goes up and down with it over a bass that only goes down, then cold and silence, and then drums and brass that pull it up again.
// It is a tune of our own. Every note of the voice is read off the letters, so the name is also what you hear.
import { lerp, part, ramp } from '@/engine/ease'
import type { Sound } from '@/engine/sound'

/** Sounds are ordered this long before they are heard, or drums would wait for the next picture. */
const LEAD = 0.12
const hz = (n: number) => 440 * 2 ** ((n - 69) / 12), cents = (c: number) => 2 ** (c / 1200)

function build(a: BaseAudioContext, out: AudioNode, noise: AudioBuffer) {
  const gain = (v: number, to: AudioNode) => { const g = a.createGain(); g.gain.value = v; g.connect(to); return g }
  const filter = (type: BiquadFilterType, f: number, to: AudioNode, { q = 0.7, db = 0 } = {}) => { const n = a.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; n.gain.value = db; n.connect(to); return n }
  const pan = (p: number, to: AudioNode) => { const n = a.createStereoPanner(); n.pan.value = p; n.connect(to); return n }
  const mix = filter('lowpass', 5200, gain(0.8, out)), hall = filter('lowpass', 2600, gain(1, mix))
  // A valley answers, twice.
  for (const [d, v, p] of [[0.29, 0.26, -0.6], [0.47, 0.17, 0.6]]) { const e = a.createDelay(1); e.delayTime.value = d; hall.connect(e); e.connect(gain(v, pan(p, mix))) }

  function tone(t: number, from: number, to: number, fall: number, len: number, vol: number, type: OscillatorType = 'sine', where: AudioNode = mix) { const o = a.createOscillator(), g = gain(0, where); o.type = type; o.frequency.setValueAtTime(from, t); if (to !== from) o.frequency.exponentialRampToValueAtTime(to, t + fall); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0008, t + len); o.connect(g); o.start(t); o.stop(t + len) }
  function wash(t: number, type: BiquadFilterType, [from, to]: [number, number], len: number, vol: number, { side = 0, q = 0.7, rise = 0.004 } = {}) { const s = a.createBufferSource(), g = gain(0, pan(side, mix)), f = filter(type, from, g, { q }); s.buffer = noise; s.loop = true; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + rise); g.gain.exponentialRampToValueAtTime(0.0008, t + len); s.connect(f); s.start(t, (t * 7.3) % 1.7); s.stop(t + len) }
  /** Something with a bow or a breath: sawtooths that do not quite agree, behind a door that opens and closes. */
  function blow(t: number, n: number, len: number, vol: number, { open = 1500, shut = 500, attack = 0.05, release = 0.12, side = 0, spread = 7, many = 3 } = {}) {
    const g = gain(0, pan(side, hall)), f = filter('lowpass', shut, g, { q: 0.6 }); f.frequency.setValueAtTime(shut, t); f.frequency.linearRampToValueAtTime(open, t + attack * 1.6); f.frequency.exponentialRampToValueAtTime(Math.max(shut, open * 0.6), t + len)
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.setTargetAtTime(vol * 0.72, t + attack, 0.2); g.gain.setTargetAtTime(0, t + len, release / 3)
    for (let i = 0; i < many; i++) { const o = a.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(hz(n) * cents((i - (many - 1) / 2) * spread - (attack < 0.05 ? 25 : 0)), t); o.frequency.linearRampToValueAtTime(hz(n) * cents((i - (many - 1) / 2) * spread), t + 0.04); o.connect(gain(1 / many, f)); o.start(t); o.stop(t + len + release * 2) }
  }
  const strings = (t: number, notes: number[], len: number, vol = 0.1, open = 1300) => notes.forEach((n, i) => blow(t, n, len, vol, { open, shut: 420, attack: Math.min(0.28, len * 0.35), release: 0.5, side: lerp(-0.7, 0.7, i / Math.max(1, notes.length - 1)), spread: 9 }))
  const brass = (t: number, notes: number[], len: number, vol = 0.16, open = 1900) => notes.forEach((n, i) => blow(t, n, len, vol, { open, shut: 320, attack: 0.035, release: 0.16, side: 0.35 - 0.2 * i, spread: 6 }))
  /** A string that is plucked, far up on a mountain. */
  const pluck = (t: number, n: number, vol = 0.12, side = 0) => { const to = pan(side, hall); tone(t, hz(n), hz(n), 0, 1.1, vol, 'triangle', to); tone(t, hz(n) * 2.001, hz(n) * 2.001, 0, 0.6, vol * 0.35, 'sine', to); tone(t, hz(n) * 3, hz(n) * 3, 0, 0.22, vol * 0.18, 'sine', to) }
  const ice = (t: number, n: number, vol = 0.05, side = 0) => { const to = pan(side, hall); tone(t, hz(n), hz(n), 0, 2.4, vol, 'sine', to); tone(t, hz(n) * 2.76, hz(n) * 2.76, 0, 0.5, vol * 0.16, 'sine', to) }
  /** A drum as large as a barn. */
  const drum = (t: number, vol = 1, f = 52, side = 0) => { tone(t, f * 2.3, f, 0.07, 0.55, 0.5 * vol, 'sine', pan(side, mix)); tone(t, f * 3.6, f * 1.9, 0.04, 0.16, 0.26 * vol, 'triangle', pan(side, mix)); wash(t, 'lowpass', [1500, 260], 0.12, 0.34 * vol, { side }) }
  const rim = (t: number, vol = 1, side = 0) => { wash(t, 'bandpass', [1500, 1100], 0.05, 0.24 * vol, { side, q: 1.4 }); tone(t, 420, 300, 0.03, 0.07, 0.09 * vol, 'triangle') }
  /** The voice of the sun. `way` is its pitch, sixty times a second or so. */
  function sing(t: number, way: number[], len: number, vol: (k: number) => number) {
    const soft = filter('lowpass', 2100, gain(1, hall)), g = gain(0, soft), pitch = Float32Array.from(way, hz), loud = Float32Array.from({ length: 200 }, (_, i) => vol(i / 199)); g.gain.setValueCurveAtTime(loud, t, len)
    const shake = a.createOscillator(), deep = a.createGain(); shake.frequency.value = 5.3; deep.gain.value = 14; shake.connect(deep); shake.start(t); shake.stop(t + len)
    for (const [type, r, v, c] of [['triangle', 1, 0.62, 0], ['sawtooth', 1, 0.2, 5], ['sawtooth', 1, 0.2, -6], ['sine', 2, 0.16, 0]] as const) { const o = a.createOscillator(); o.type = type; o.detune.value = c; deep.connect(o.detune); o.frequency.setValueCurveAtTime(r === 1 ? pitch : pitch.map((p) => p * r), t, len); o.connect(gain(v, g)); o.start(t); o.stop(t + len) }
  }
  return { tone, wash, blow, strings, brass, pluck, ice, drum, rim, sing }
}
type Band = ReturnType<typeof build>
type Bar = (g: Band, at: (beat: number) => number, B: number) => void

/** One chord for every letter, over a bass that goes down like the sun: from D major to a bare fifth. */
const CHORDS = [[50, 57, 62, 66, 69], [49, 57, 61, 64, 69], [47, 54, 62, 66, 71], [45, 57, 61, 64, 69], [43, 55, 59, 62, 67], [41, 53, 57, 62, 65], [40, 52, 58, 62, 67], [38, 50, 57, 62, 69]]
const SCALE = [[2, 4, 6, 9, 11], [1, 4, 6, 9, 11], [2, 4, 6, 9, 11], [1, 4, 6, 9, 11], [2, 4, 7, 9, 11], [0, 2, 5, 7, 9], [2, 4, 7, 10], [2, 5, 9]]
/** The note of the chord's own scale that is nearest. */
const nearest = (n: number, i: number) => { let best = n, far = 99; for (let m = Math.floor(n) - 7; m < n + 8; m++) if (SCALE[i].includes(((m % 12) + 12) % 12) && Math.abs(m - n) < far) { far = Math.abs(m - n); best = m } return best }

/** What is played from which beat. `height` is where the sun is: 0 on the horizon and 1 at the top of a letter. */
const song = (height: (beat: number) => number): [from: number, bar: Bar][] => {
  const pitch = (b: number) => nearest(lerp(62, 83, (height(b) + 0.15) / 1.15) - 3 * part(b, 6, 16), Math.min(7, Math.max(0, Math.floor(b / 2))))
  return [
    // It comes in with the camera.
    [-4.2, (g, at) => { g.strings(at(0), [50, 57, 62, 69], at(4) - at(0), 0.075); g.wash(at(0), 'bandpass', [300, 900], at(4.4) - at(0), 0.09, { rise: 1.2 }); [69, 74, 78, 81].forEach((n, i) => g.pluck(at(2.2 + i * 0.5), n, 0.07 + 0.015 * i, 0.5 - 0.3 * i)) }],
    [0, (g, at, B) => {
      const N = 900, raw = Array.from({ length: N }, (_, i) => pitch((i / N) * 16.6)), r = Math.round((0.07 / (16.6 * B)) * N), way = raw.map((_, i) => { let s = 0; for (let k = -r; k <= r; k++) s += raw[Math.min(N - 1, Math.max(0, i + k))]; return s / (2 * r + 1) })
      g.sing(at(0), way, 16.6 * B, (k) => 0.24 * ramp(k, 0, 0.02) * (1 - 0.35 * k) * (1 - ramp(k, 0.93, 1)))
    }],
    ...CHORDS.map((c, i): [number, Bar] => [i * 2, (g, at, B) => {
      const fade = 1 - 0.05 * i; g.strings(at(0), c.slice(1), 2 * B, 0.085 * fade, 1500 - 110 * i); g.blow(at(0), c[0], 1.9 * B, 0.2 * fade, { open: 620, shut: 240, attack: 0.05, release: 0.3 }); g.tone(at(0), hz(c[0] - 12), hz(c[0] - 12), 0, 1.5 * B, 0.12)
      for (const e of [0, 0.5, 1, 1.5]) g.pluck(at(e), pitch(i * 2 + e) + (i < 4 ? 0 : -12 * (e % 1 ? 1 : 0)), (e ? 0.075 : 0.11) * fade, e - 0.75)
      if (i < 5) { g.drum(at(0), 0.34 - 0.04 * i); g.rim(at(1), 0.35 - 0.06 * i, 0.3) }
      // The line on the map, one dash after the other.
      if (i === 2) for (let k = 0; k < 8; k++) g.ice(at(1.05 + k * 0.11), 98 - k * 2 - (k > 3 ? 1 : 0), 0.026, 0.5 - k * 0.12)
    }]),
    // Nothing. Wind, and ice.
    [16.6, (g, at) => { g.wash(at(0), 'bandpass', [420, 260], at(5) - at(0), 0.2, { rise: 0.7, q: 1.6, side: -0.3 }); g.tone(at(0), hz(26), hz(26), 0, 2.2, 0.16); [[0.2, 86], [1.1, 93], [1.9, 89], [2.6, 81]].forEach(([b, n], i) => g.ice(at(b), n, 0.075, i % 2 ? 0.5 : -0.5)) }],
    [20, (g, at, B) => {
      g.tone(at(0), 190, 82, 0.05, 0.2, 0.42, 'triangle'); g.rim(at(0), 1.5); g.rim(at(0.12), 0.6)
      ;[50, 53, 57, 62, 65].forEach((n, i) => { const b = 0.5 + i * 0.5, s = 0.8 - i * 0.36; g.wash(at(b), 'bandpass', [240, 1500], 1.5, 0.36, { side: s, rise: 0.16, q: 0.8 }); g.wash(at(b), 'lowpass', [500, 130], 0.6, 0.45, { side: s, rise: 0.02 }); g.drum(at(b), 0.55 + 0.07 * i, 44 + i * 3, s * 0.6); g.brass(at(b), [n], (3 - i * 0.4) * B, 0.15, 1300 + 100 * i) })
    }],
    // On their way. Bows on low strings, and drums that are getting nearer.
    [23, (g, at, B) => { for (let k = 0; k < 16; k++) { const b = k / 4, n = [38, 38, 50, 38, 34, 34, 46, 36][Math.floor(k / 2) % 8]; g.blow(at(b), n + 12, 0.17 * B, 0.13 + 0.006 * k, { open: 900 + 40 * k, shut: 300, attack: 0.012, release: 0.05 }); if (k % 2 === 0 || k > 9) g.drum(at(b), 0.2 + 0.03 * k, k % 4 ? 72 : 52, k % 2 ? 0.4 : -0.3) } g.strings(at(0), [62, 65, 69], 2 * B, 0.07); g.strings(at(2), [58, 65, 70], B, 0.08); g.strings(at(3), [60, 64, 67], B, 0.09)
      for (let j = 0; j < 5; j++) { const b = 3 + j * 0.2, n = [50, 57, 62, 65, 69][j]; g.pluck(at(b), n, 0.24, 0.5 - j * 0.25); g.tone(at(b), hz(n) * 0.94, hz(n), 0.09, 0.3, 0.08, 'sawtooth') } }],
    // Heave, heave, HEAVE, for every letter.
    ...([[46, [58, 62, 65]], [48, [60, 64, 67]], [50, [62, 65, 69]], [53, [65, 69, 72]]] as [number, number[]][]).map(([low, c], i): [number, Bar] => [27 + i, (g, at, B) => {
      for (const h of [0, 1, 2]) { g.drum(at(h / 3), [0.75, 0.6, 0.95][h], h === 2 ? 48 : 60, h - 1); g.blow(at(h / 3), low, 0.24 * B, 0.3, { open: 1100 + 250 * h, shut: 260, attack: 0.015, release: 0.05 }) } g.brass(at(0), c, 0.86 * B, 0.16 + 0.015 * i, 1700 + 200 * i); g.tone(at(0), hz(low - 12), hz(low - 12), 0, B, 0.13); g.wash(at(0.95), 'bandpass', [900, 420], 0.45, 0.2, { side: 0.3 - 0.2 * i })
    }]),
    [31, (g, at, B) => {
      for (const h of [0, 1, 2, 3]) { const b = h * 0.75; g.drum(at(b), 0.85 + 0.06 * h, 50); g.drum(at(b + 0.375), 0.4 + 0.1 * h, 74, h % 2 ? 0.5 : -0.5); g.blow(at(b), 45, 0.6 * B, 0.32, { open: 1000 + 250 * h, shut: 260, attack: 0.02, release: 0.06 }); g.tone(at(b), hz(33), hz(33), 0, 0.7 * B, 0.14); g.brass(at(b), [[57, 62, 64], [57, 62, 66], [57, 62, 67], [57, 61, 64, 69]][h], 0.66 * B, 0.18, 1900 + 200 * h) }
      for (let k = 0; k < 6; k++) g.drum(at(2.25 + k * 0.125), 0.25 + 0.1 * k, 66, 0.2)
    }],
    // There. And then you can hear who was in it.
    [34, (g, at, B) => { g.drum(at(0), 1.35, 44); g.brass(at(0), [50, 57, 62, 66, 69], 0.7 * B, 0.19, 2500); g.tone(at(0), hz(38), hz(38), 0, 1, 0.22); g.wash(at(0.05), 'bandpass', [1100, 350], 0.8, 0.3)
      g.blow(at(0.8), 36, 0.75 * B, 0.3, { open: 700, shut: 200, attack: 0.16, release: 0.1, spread: 40 }); g.tone(at(1.75), 620, 900, 0.3, 0.42, 0.045)
      for (let j = 0; j < 5; j++) { const b = 0.5 + (0.24 + j * 0.09) / B; g.drum(at(b), 0.5, 88, 0.6 - j * 0.3); g.wash(at(b + 0.05), 'bandpass', [2300, 1300], 0.55, 0.13, { side: 0.6 - j * 0.3 }) } }],
    // Morning.
    [36.4, (g, at, B) => { g.wash(at(-0.5), 'bandpass', [500, 1700], 0.75 * B, 0.12, { rise: 0.2 }); g.brass(at(0), [50, 57, 62, 66], 1.9 * B, 0.19, 2000); g.brass(at(2), [55, 59, 62, 67], 0.9 * B, 0.18, 2000); g.strings(at(0), [62, 66, 69, 74, 78], 2 * B, 0.15, 2700); g.strings(at(2), [62, 67, 71, 74, 79], B, 0.15, 2700); g.strings(at(3), [50, 57, 62, 66, 69, 74, 81], 2.2 * B, 0.14, 2700); g.brass(at(3), [50, 57, 62, 66, 69], 1.9 * B, 0.18, 2100); [[0, 38], [2, 43], [3, 38]].forEach(([b, n]) => { g.drum(at(b), 0.6, 50); g.tone(at(b), hz(n), hz(n), 0, 1.6 * B, 0.2) })
      // Eight notes, one for each letter.
      ;[74, 78, 81, 86, 83, 86, 88, 90].forEach((n, i) => { g.pluck(at(0.25 + i * 0.375), n, 0.17, 0.6 - i * 0.16); if (i > 5) g.ice(at(0.25 + i * 0.375), n, 0.05) }); g.ice(at(3.4), 93, 0.06) }],
  ]
}

const bands = new WeakMap<AudioNode, { band: Band; zero: number }>()
/** The music as cues for a show whose first beat is at `one`, with `B` seconds from one to the next. */
export const music = (sound: Sound, one: number, B: number, height: (beat: number) => number): [number, () => void][] => song(height).map(([from, bar]) => { const at = Math.max(0.16, one + from * B); return [at - LEAD, () => sound.patch((a, out, noise) => {
  let b = bands.get(out); if (!b) bands.set(out, (b = { band: build(a, out, noise), zero: -9 }))
  // The clock of the sound is the better one. Follow the show only when the two have really drifted apart.
  const now = a.currentTime + LEAD - at; if (Math.abs(now - b.zero) > 0.06) b.zero = now
  const zero = b.zero; bar(b.band, (k) => Math.max(a.currentTime, zero + at + k * B), B)
})] })
