// The music for a night in June: a waltz that is as light as the sky, a voice that goes up and down with the sun over it, a short and mild night, and then drums and brass that pull the sun out of bed.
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

/** One chord for every letter. In the north they do not want to come down, and south of the circle the bass goes to bed. */
const CHORDS = [[50, 57, 62, 66, 69], [54, 57, 62, 66, 69], [55, 59, 62, 67, 71], [57, 61, 64, 69, 73], [59, 62, 66, 69, 74], [52, 55, 59, 62, 67], [43, 55, 58, 62, 67], [38, 50, 57, 62, 66]]
const SCALE = [[2, 4, 6, 9, 11], [2, 4, 6, 9, 11], [2, 4, 7, 9, 11], [1, 4, 6, 9, 11], [2, 4, 6, 9, 11], [2, 4, 7, 9, 11], [2, 5, 7, 9, 10], [2, 4, 6, 9]]
/** The note of the chord's own scale that is nearest. */
const nearest = (n: number, i: number) => { let best = n, far = 99; for (let m = Math.floor(n) - 7; m < n + 8; m++) if (SCALE[i].includes(((m % 12) + 12) % 12) && Math.abs(m - n) < far) { far = Math.abs(m - n); best = m } return best }

/** What is played from which beat. A beat has three steps. `height` is where the sun is: 0 on the horizon and 1 at the top of a letter. */
const song = (height: (beat: number) => number): [from: number, bar: Bar][] => {
  const pitch = (b: number) => nearest(lerp(69, 86, height(b)) - 5 * part(b, 7.8, 8.6), Math.min(7, Math.max(0, Math.floor(b)))), step = 1 / 3, SUNG = 8.6
  return [
    // It comes in with the camera.
    [-2.6, (g, at) => { g.strings(at(0), [50, 57, 62, 66], at(2.6) - at(0), 0.085, 1700); g.wash(at(0), 'bandpass', [400, 1200], at(2.7) - at(0), 0.08, { rise: 0.8 }); [62, 66, 69, 74, 78, 81].forEach((n, i) => g.pluck(at(0.6 + i * step), n, 0.09 + 0.01 * i, 0.5 - 0.2 * i)) }],
    [0, (g, at, B) => {
      const N = 700, raw = Array.from({ length: N }, (_, i) => pitch((i / N) * SUNG)), r = Math.round((0.045 / (SUNG * B)) * N), way = raw.map((_, i) => { let s = 0; for (let k = -r; k <= r; k++) s += raw[Math.min(N - 1, Math.max(0, i + k))]; return s / (2 * r + 1) })
      g.sing(at(0), way, SUNG * B, (k) => 0.23 * ramp(k, 0, 0.03) * (1 - 0.3 * ramp(k, 0.6, 0.9)) * (1 - ramp(k, 0.9, 1)))
    }],
    ...CHORDS.map((c, i): [number, Bar] => [i, (g, at, B) => {
      const south = i > 4, fade = south ? 0.95 - 0.1 * (i - 5) : 1; g.strings(at(0), c.slice(1), B, 0.085 * fade, 1900 - 130 * i); g.blow(at(0), c[0], 0.8 * B, 0.2 * fade, { open: 700, shut: 240, attack: 0.03, release: 0.12 }); g.tone(at(0), hz(c[0] - 12), hz(c[0] - 12), 0, 0.9 * B, 0.12)
      // One on the ground and two on the toes.
      for (const k of [0, 1, 2]) { g.pluck(at(k * step), k ? c[k + 2] + (south ? 0 : 12) : c[0] + 12, (k ? 0.1 : 0.12) * fade, 0.5 * (k - 1)); if (!south && k) g.rim(at(k * step), 0.26, 0.4 * k - 0.6) } g.drum(at(0), 0.34 * fade)
      // The line on the map, one dash after the other.
      if (i === 4) for (let k = 0; k < 6; k++) g.ice(at(0.45 + k * 0.1), 98 - k * 2, 0.028, 0.5 - k * 0.16)
    }]),
    // A mild night. Somebody breathes, a bird has not gone to bed.
    [8.5, (g, at) => { g.strings(at(0), [50, 57, 61, 66], at(2.4) - at(0), 0.085, 900); g.wash(at(0), 'bandpass', [500, 330], at(2.6) - at(0), 0.13, { rise: 0.5, q: 1.4, side: -0.3 }); g.tone(at(0), hz(38), hz(38), 0, 1.5, 0.14); for (const [b, n, v] of [[0.35, 86, 0.05], [0.52, 90, 0.05], [0.69, 86, 0.04], [1.5, 88, 0.045], [1.67, 93, 0.045], [1.84, 90, 0.035]]) g.tone(at(b), hz(n) * 0.97, hz(n), 0.05, 0.16, v); g.pluck(at(1), 69, 0.08, -0.4); g.pluck(at(2), 66, 0.07, 0.4) }],
    [11, (g, at, B) => {
      g.tone(at(0), 190, 82, 0.05, 0.2, 0.42, 'triangle'); g.rim(at(0), 1.5); g.rim(at(0.1), 0.6)
      ;[50, 57, 62].forEach((n, i) => { const b = 0.34 + i * 0.67, s = 0.7 - i * 0.6; g.wash(at(b), 'bandpass', [240, 1500], 1.4, 0.38, { side: s, rise: 0.14, q: 0.8 }); g.wash(at(b), 'lowpass', [500, 130], 0.6, 0.42, { side: s, rise: 0.02 }); g.drum(at(b), 0.65 + 0.08 * i, 46 + i * 4, s * 0.6); g.brass(at(b), [n, n + 7], (2.3 - i * 0.6) * B, 0.14, 1500 + 150 * i) })
    }],
    // Along the whole coast. A gallop, because that is what three steps to a beat turn into when they are in a hurry.
    [12.5, (g, at, B) => { for (let k = 0; k < 12; k++) { const b = k / 3, low = [38, 36, 43, 45][Math.floor(k / 3)]; g.blow(at(b), k % 3 === 1 ? low + 19 : low + 12, 0.24 * B, 0.15 + 0.006 * k, { open: 1000 + 50 * k, shut: 300, attack: 0.012, release: 0.05 }); if (k % 3 !== 1) g.drum(at(b), (k % 3 ? 0.26 : 0.42) + 0.02 * k, k % 3 ? 74 : 54, k % 3 ? 0.4 : -0.3) }
      ;[[62, 66, 69], [60, 64, 67], [59, 62, 67], [61, 64, 69]].forEach((c, i) => { g.strings(at(i), c.map((n) => n + 12), B, 0.07, 1800); g.brass(at(i), c, 0.8 * B, 0.09 + 0.02 * i, 1500 + 150 * i) })
      // Three ropes that go tight.
      for (let j = 0; j < 3; j++) { const b = 2.9 + j * 0.34, n = [50, 57, 62][j]; g.pluck(at(b), n, 0.26, 0.5 - j * 0.5); g.tone(at(b), hz(n) * 0.94, hz(n), 0.09, 0.3, 0.08, 'sawtooth') } }],
    // Heave, heave, HEAVE.
    ...([[16.5, 43, [59, 62, 67, 71]], [18, 48, [60, 64, 67, 72]]] as [number, number, number[]][]).map(([from, low, c], i): [number, Bar] => [from, (g, at, B) => {
      for (const h of [0, 1, 2]) { const b = h / 2; g.drum(at(b), [0.75, 0.7, 1][h], h === 2 ? 48 : 58, 0.3 * (h - 1)); g.drum(at(b + step), 0.34, 78, 0.5); g.blow(at(b), low, 0.4 * B, 0.32, { open: 1100 + 250 * h, shut: 260, attack: 0.015, release: 0.06 }); g.brass(at(b), c.map((n) => n + (h === 2 ? 0 : -[5, 3][h])), 0.42 * B, 0.13 + 0.015 * h + 0.015 * i, 1600 + 250 * h); g.tone(at(b), hz(low - 12), hz(low - 12), 0, 0.45 * B, 0.13) } g.wash(at(1.45), 'bandpass', [900, 420], 0.45, 0.2, { side: 0.3 - 0.4 * i })
    }]),
    [19.5, (g, at, B) => {
      for (const h of [0, 1, 2, 3]) { const b = h * 0.75; g.drum(at(b), 0.85 + 0.06 * h, 50); g.drum(at(b + 0.375), 0.4 + 0.1 * h, 74, h % 2 ? 0.5 : -0.5); g.blow(at(b), 45, 0.6 * B, 0.32, { open: 1000 + 250 * h, shut: 260, attack: 0.02, release: 0.06 }); g.tone(at(b), hz(33), hz(33), 0, 0.7 * B, 0.14); g.brass(at(b), [[57, 62, 64], [57, 62, 66], [57, 62, 67], [57, 61, 64, 69]][h], 0.66 * B, 0.18, 1900 + 200 * h) }
      for (let k = 0; k < 6; k++) g.drum(at(2.25 + k * 0.125), 0.25 + 0.1 * k, 66, 0.2)
    }],
    // There. And then you can hear who was in it.
    [22.5, (g, at, B) => { g.drum(at(0), 1.35, 44); g.brass(at(0), [50, 57, 62, 66, 69], 0.5 * B, 0.19, 2500); g.tone(at(0), hz(38), hz(38), 0, 0.8, 0.22); g.wash(at(0.05), 'bandpass', [1100, 350], 0.7, 0.3)
      g.blow(at(0.6), 36, 0.8 * B, 0.32, { open: 700, shut: 200, attack: 0.16, release: 0.1, spread: 40 }); g.tone(at(1.55), 620, 900, 0.3, 0.42, 0.045)
      for (let j = 0; j < 3; j++) { const b = 0.4 + (0.24 + j * 0.14) / B; g.drum(at(b), 0.6, 88, 0.5 - j * 0.5); g.wash(at(b + 0.04), 'bandpass', [2300, 1300], 0.55, 0.14, { side: 0.5 - j * 0.5 }) } }],
    // Morning, and the waltz again.
    [24.7, (g, at, B) => { g.brass(at(0), [50, 57, 62, 66], 0.95 * B, 0.18, 2000); g.brass(at(1), [55, 59, 62, 67], 0.9 * B, 0.18, 2000); g.strings(at(0), [62, 66, 69, 74, 78], B, 0.15, 2700); g.strings(at(1), [62, 67, 71, 74, 79], B, 0.15, 2700); g.strings(at(2), [50, 57, 62, 66, 69, 74, 81], 1.6 * B, 0.14, 2700); g.brass(at(2), [50, 57, 62, 66, 69], 1.3 * B, 0.18, 2100); [[0, 38], [1, 43], [2, 38]].forEach(([b, n]) => { g.drum(at(b), 0.6, 50); g.tone(at(b), hz(n), hz(n), 0, 0.95 * B, 0.2) })
      // Eight notes, one for each letter.
      ;[74, 78, 81, 83, 86, 83, 86, 90].forEach((n, i) => { g.pluck(at(i * step), n, 0.17, 0.6 - i * 0.16); if (i > 5) g.ice(at(i * step), n, 0.05) }) }],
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
