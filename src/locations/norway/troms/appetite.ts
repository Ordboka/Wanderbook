// The music for the hungry sun: a tune on tiptoe in the cold, for a clarinet and a bassoon who would rather not be heard, and then a band that puts on weight with every letter it eats.
// It is a tune of our own, in D. It is minor as long as nobody has had anything.
import { dice } from '@/engine/ease'
import type { Sound } from '@/engine/sound'

/** Seconds per beat. Two of them are one letter. */
export const B = 0.375
/** Sounds are ordered this long before they are heard, or drums would wait for the next picture. */
const LEAD = 0.12
const hz = (n: number) => 440 * 2 ** ((n - 69) / 12), cents = (c: number) => 2 ** (c / 1200)
type Line = [n: number, len: number][]
/** 'note:beats …', with r for a rest. */
const line = (s: string): Line => s.split(/[ |]+/).map((k) => { const [n, l] = k.split(':'); return [n === 'r' ? 0 : +n, +(l ?? 0.5)] })

function build(a: BaseAudioContext, out: AudioNode, noise: AudioBuffer) {
  const gain = (v: number, to: AudioNode) => { const g = a.createGain(); g.gain.value = v; g.connect(to); return g }
  const filter = (type: BiquadFilterType, f: number, to: AudioNode, { q = 0.7, db = 0 } = {}) => { const n = a.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; n.gain.value = db; n.connect(to); return n }
  const pan = (p: number, to: AudioNode) => { const n = a.createStereoPanner(); n.pan.value = p; n.connect(to); return n }
  const mix = filter('lowpass', 5400, gain(0.98, out)), hall = filter('lowpass', 2600, gain(1, mix))
  // The mountains on the other side of the sound.
  for (const [d, v, p] of [[0.31, 0.2, -0.6], [0.52, 0.12, 0.6]]) { const e = a.createDelay(1); e.delayTime.value = d; hall.connect(e); e.connect(gain(v, pan(p, mix))) }

  function tone(t: number, from: number, to: number, fall: number, len: number, vol: number, type: OscillatorType = 'sine', where: AudioNode = mix) { const o = a.createOscillator(), g = gain(0, where); o.type = type; o.frequency.setValueAtTime(from, t); if (to !== from) o.frequency.exponentialRampToValueAtTime(to, t + fall); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0008, t + len); o.connect(g); o.start(t); o.stop(t + len) }
  function wash(t: number, type: BiquadFilterType, [from, to]: [number, number], len: number, vol: number, { side = 0, q = 0.7, rise = 0.004 } = {}) { const s = a.createBufferSource(), g = gain(0, pan(side, mix)), f = filter(type, from, g, { q }); s.buffer = noise; s.loop = true; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + rise); g.gain.exponentialRampToValueAtTime(0.0008, t + len); s.connect(f); s.start(t, (t * 7.3) % 1.7); s.stop(t + len) }

  // ---------- wood ----------
  const wave = (h: number[]) => a.createPeriodicWave(new Float32Array(h.length + 1), Float32Array.from([0, ...h]))
  /** A clarinet has only every other overtone when it plays low, and that is why it sounds hollow. A bassoon has them all, and a nose. */
  const REED = { clarinet: { w: wave([1, 0.03, 0.62, 0.05, 0.34, 0.06, 0.2, 0.05, 0.1, 0.04, 0.05]), to: filter('lowpass', 2300, gain(0.7, pan(-0.25, hall))) }, bassoon: { w: wave([0.5, 0.8, 1, 0.75, 0.5, 0.28, 0.2, 0.16, 0.12, 0.08, 0.05, 0.03]), to: filter('peaking', 480, filter('lowpass', 1900, gain(0.52, pan(0.25, hall))), { q: 1.4, db: 6 }) } }
  /** `slide` is how far below it starts, in semitones, and `end` where it goes. */
  function reed(who: keyof typeof REED, t: number, n: number, len: number, vol = 0.3, { slide = 0, end = 0, shake = len > 0.4 ? 10 : 0 } = {}) {
    const { w, to } = REED[who], o = a.createOscillator(), g = gain(0, to), f = hz(n); o.setPeriodicWave(w); o.frequency.setValueAtTime(f * cents(-100 * slide - 12), t); o.frequency.exponentialRampToValueAtTime(f, t + (slide ? Math.min(0.14, len * 0.5) : 0.03)); if (end) { o.frequency.setValueAtTime(f, t + len * 0.45); o.frequency.exponentialRampToValueAtTime(f * cents(end * 100), t + len) }
    if (shake) { const v = a.createOscillator(), d = gain(0, o.detune as unknown as AudioNode); v.frequency.value = 5.2; d.gain.setValueAtTime(0, t + 0.15); d.gain.linearRampToValueAtTime(shake, t + 0.4); v.connect(d); v.start(t); v.stop(t + len + 0.1) }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.022); g.gain.linearRampToValueAtTime(vol * 0.75, t + len * 0.8); g.gain.linearRampToValueAtTime(0, t + len + 0.035); o.connect(g); o.start(t); o.stop(t + len + 0.05); wash(t, 'bandpass', [1500, 1100], 0.03, vol * 0.1)
  }
  /** `dry` is how much of its length a note is held: short ones walk on tiptoe. */
  function play(who: keyof typeof REED, at: (b: number) => number, l: Line, { up = 0, vol = 0.3, dry = 0.55 } = {}) { let b = 0; for (const [n, len] of l) { if (n) reed(who, at(b), n + up, (at(b + len) - at(b)) * (len > 0.8 ? 0.85 : dry), vol * (b % 1 ? 0.82 : 1)); b += len } }

  // ---------- brass and bows ----------
  /** Sawtooths that do not quite agree, behind a door that opens and closes. */
  function blow(t: number, n: number, len: number, vol: number, { open = 1500, shut = 400, attack = 0.03, release = 0.12, side = 0, spread = 7, many = 3, from = 0 } = {}) {
    const g = gain(0, pan(side, hall)), f = filter('lowpass', shut, g, { q: 0.6 }); f.frequency.setValueAtTime(shut, t); f.frequency.linearRampToValueAtTime(open, t + attack * 1.6); f.frequency.exponentialRampToValueAtTime(Math.max(shut, open * 0.6), t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.setTargetAtTime(vol * 0.74, t + attack, 0.2); g.gain.setTargetAtTime(0, t + len, release / 3)
    for (let i = 0; i < many; i++) { const o = a.createOscillator(), h = hz(n) * cents((i - (many - 1) / 2) * spread); o.type = 'sawtooth'; o.frequency.setValueAtTime(h * cents(from ? from * 100 : -20), t); o.frequency.exponentialRampToValueAtTime(h, t + (from ? len * 0.85 : 0.04)); o.connect(gain(1 / many, f)); o.start(t); o.stop(t + len + release * 2) }
  }
  const strings = (t: number, notes: number[], len: number, vol = 0.08, open = 1400, attack = 0.3) => notes.forEach((n, i) => blow(t, n, len, vol, { open, shut: 420, attack: Math.min(attack, len * 0.4), release: 0.5, side: -0.7 + (1.4 * i) / Math.max(1, notes.length - 1), spread: 9 }))
  const brass = (t: number, notes: number[], len: number, vol = 0.14, open = 1800) => notes.forEach((n, i) => blow(t, n, len, vol, { open, shut: 320, release: 0.1, side: 0.45 - 0.22 * i, spread: 6 }))
  /** The stomach of the band. */
  const tuba = (t: number, n: number, len: number, vol = 0.3, from = 0) => { blow(t, n, len, vol, { open: 620, shut: 180, attack: 0.022, release: 0.07, spread: 5, many: 2, from }); if (!from) tone(t, hz(n), hz(n), 0, len + 0.12, vol * 0.7) }
  const pluck = (t: number, n: number, vol = 0.12, side = 0, len = 0.5) => { const to = pan(side, hall); tone(t, hz(n), hz(n), 0, len, vol, 'triangle', to); tone(t, hz(n) * 2.001, hz(n) * 2.001, 0, len * 0.5, vol * 0.3, 'sine', to); wash(t, 'bandpass', [900, 700], 0.02, vol * 0.4, { side }) }
  const ice = (t: number, n: number, vol = 0.05, side = 0, len = 1.8) => { const to = pan(side, hall); tone(t, hz(n), hz(n), 0, len, vol, 'sine', to); tone(t, hz(n) * 2.76, hz(n) * 2.76, 0, len * 0.2, vol * 0.14, 'sine', to) }

  // ---------- hands and feet ----------
  const drum = (t: number, vol = 1, f = 52, side = 0) => { tone(t, f * 2.3, f, 0.07, 0.45, 0.5 * vol, 'sine', pan(side, mix)); wash(t, 'lowpass', [1300, 240], 0.1, 0.3 * vol, { side }) }
  /** `many` people, who are not quite together. */
  const claps = (t: number, many: number, vol = 1) => { for (let i = 0; i < many; i++) wash(t + 0.028 * dice(i, Math.round(t * 9)), 'bandpass', [1000 + 170 * i, 900 + 120 * i], i === many - 1 ? 0.09 : 0.035, (0.42 * vol) / Math.sqrt(many), { side: (i % 2 ? 1 : -1) * (0.15 + 0.1 * i), q: 1.2 }) }
  /** Boots on dry snow. */
  const snow = (t: number, vol = 0.1, side = 0) => wash(t, 'bandpass', [1500, 2300], 0.05, vol, { side, q: 1.8, rise: 0.02 })

  // ---------- mouths ----------
  /** Everybody at once: a throat each, and one vowel. */
  function shout(t: number, len: number, [f1, f2]: [number, number], vol: number, many = 7, drop = 0.85) {
    const all = gain(0, mix), throat = gain(1, a.createGain()); for (const [f, v, q] of [[f1, 1, 5], [f2, 0.6, 8], [2600, 0.2, 9]]) throat.connect(filter('bandpass', f, gain(v, all), { q })); all.gain.setValueAtTime(0, t); all.gain.linearRampToValueAtTime(vol, t + 0.03); all.gain.setValueAtTime(vol, t + len * 0.6); all.gain.exponentialRampToValueAtTime(0.001, t + len + 0.1)
    for (let i = 0; i < many; i++) { const o = a.createOscillator(), f = [124, 236, 158, 281, 141, 212, 187, 254, 172][i % 9], s = t + 0.03 * dice(i, 5); o.type = 'sawtooth'; o.frequency.setValueAtTime(f, s); o.frequency.linearRampToValueAtTime(f * 1.12, s + 0.07); o.frequency.linearRampToValueAtTime(f * drop, t + len + 0.1); o.connect(gain(1.5 / many, throat)); o.start(s); o.stop(t + len + 0.12) }
  }
  /** A letter goes in: like spaghetti, from the first bun to the last. */
  const slurp = (t: number, len: number, vol = 0.2, side = 0) => { wash(t, 'bandpass', [420, 1900], len, vol, { side, q: 2.4, rise: len * 0.8 }); tone(t, 190, 620, len * 0.95, len, vol * 0.3, 'triangle') }
  /** And is chewed: a crust, and then something soft. */
  const munch = (t: number, vol = 1) => { for (const [d, f, v] of [[0, 1500, 0.3], [0.022, 1050, 0.34], [0.05, 700, 0.26]]) wash(t + d, 'bandpass', [f, f * 0.7], 0.045, v * vol, { q: 1.3, side: 0.1 }); tone(t, 170, 105, 0.07, 0.12, 0.26 * vol, 'triangle') }
  const gulp = (t: number, vol = 1) => { tone(t, 420, 95, 0.13, 0.2, 0.34 * vol); tone(t + 0.12, 90, 190, 0.07, 0.13, 0.3 * vol) }
  /** From the very bottom, and with satisfaction. */
  function burp(t: number, len: number, vol: number) {
    const o = a.createOscillator(), all = gain(0, mix), flap = gain(0.62, a.createGain()), lfo = a.createOscillator(), loud = [0, 0.75, 1, 0.92, 0.96, 0.8, 0.55, 0], way = [70, 88, 82, 90, 78, 72, 84, 62]
    for (const [f, v, q] of [[430, 1, 4], [820, 0.55, 5], [180, 0.8, 1.2]]) flap.connect(filter('bandpass', f, gain(v, all), { q })); o.type = 'sawtooth'; o.frequency.setValueCurveAtTime(Float32Array.from(way), t, len); all.gain.setValueCurveAtTime(Float32Array.from(loud, (v) => v * vol), t, len); lfo.frequency.setValueAtTime(31, t); lfo.frequency.linearRampToValueAtTime(19, t + len); lfo.connect(gain(0.36, flap.gain as unknown as AudioNode)); o.connect(flap); for (const x of [o, lfo]) { x.start(t); x.stop(t + len) }
  }
  /** An empty stomach, some way off. */
  function growl(t: number, len: number, vol: number) { const o = a.createOscillator(), g = gain(0, filter('lowpass', 420, mix)), w = a.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueCurveAtTime(Float32Array.from([62, 74, 58, 90, 70, 104, 66]), t, len); g.gain.setValueCurveAtTime(Float32Array.from([0, 0.7, 0.4, 1, 0.5, 0.8, 0], (v) => v * vol), t, len); w.frequency.value = 17; w.connect(gain(vol * 0.4, g.gain as unknown as AudioNode)); o.connect(g); for (const x of [o, w]) { x.start(t); x.stop(t + len) } }
  return { tone, wash, reed, play, blow, strings, brass, tuba, pluck, ice, drum, claps, snow, shout, slurp, munch, gulp, burp, growl }
}
type Band = ReturnType<typeof build>
type Bar = (g: Band, at: (beat: number) => number) => void

const CREEP = line('50:.5 r:.5 53:.5 r:.5 57:.5 56:.5 57:1'), CREEP2 = line('58:.5 r:.5 57:.5 r:.5 53:.5 52:.5 53:1'), HURRY = line('50:.5 53 57 53 51 54 58 54')
/** One bar for every letter: what the tuba has, what the others have on top, and the tune. */
const MEALS: { low: [number, number]; chord: number[]; tune: Line }[] = [
  { low: [38, 45], chord: [57, 62, 66], tune: line('62:.5 66 69 66') },
  { low: [43, 38], chord: [59, 62, 67], tune: line('67:.5 71 74 71') },
  { low: [40, 47], chord: [59, 62, 68], tune: line('68:.5 71 76 71') },
  { low: [45, 40], chord: [61, 64, 69], tune: line('69:.5 73 76 79') },
  { low: [45, 33], chord: [61, 67, 69], tune: line('81:.5 79 76 73') },
]
/** What is played from which beat. */
const SONG: [from: number, bar: Bar][] = [
  // Cold, and a lot of boots. The baker pours.
  [0.5, (g, at) => {
    g.wash(at(0), 'bandpass', [260, 420], at(11) - at(0), 0.16, { rise: 1, q: 1.2, side: -0.3 }); [[0, 86], [2, 81], [4.5, 89], [6.5, 84]].forEach(([b, n], i) => g.ice(at(b), n, 0.045, i % 2 ? 0.5 : -0.5))
    for (let i = 0; i < 5; i++) g.tone(at(1.2 + i * 0.5), 170 + 22 * i, 250 + 26 * i, 0.09, 0.13, 0.13, 'sine') // glug, glug
    for (let i = 0; i < 22; i++) g.snow(at(i * 0.5), 0.05 + 0.006 * i, 0.6 * Math.sin(i * 1.9))
  }],
  [1, (g, at) => { g.play('bassoon', at, CREEP, { vol: 0.3 }); for (const b of [0, 1, 2, 3]) g.pluck(at(b), b % 2 ? 45 : 38, 0.13, 0.2, 0.3) }],
  [5, (g, at) => { g.play('bassoon', at, CREEP2, { vol: 0.32 }); g.play('clarinet', at, CREEP2, { up: 12, vol: 0.13 }); for (const b of [0, 1, 2, 3]) g.pluck(at(b), b % 2 ? 41 : 46, 0.15, 0.2, 0.3) }],
  [9, (g, at) => { for (const w of ['bassoon', 'clarinet'] as const) g.play(w, at, HURRY.slice(0, 5), { up: w === 'clarinet' ? 12 : 0, vol: w === 'clarinet' ? 0.2 : 0.32 }); for (let i = 0; i < 10; i++) g.pluck(at(i * 0.25), 38 + (i >> 1), 0.07 + 0.012 * i, 0.4 - 0.08 * i, 0.2); g.wash(at(1.2), 'bandpass', [500, 1500], at(2.8) - at(1.2), 0.12, { rise: 0.45 }) }],
  // Down.
  [12, (g, at) => { g.drum(at(0), 1.3, 46); g.drum(at(0.06), 0.7, 64, 0.4); g.tuba(at(0), 38, 0.3, 0.34); g.strings(at(0), [50, 57, 62, 65], 0.9, 0.07, 1100, 0.02); g.shout(at(-0.05), 0.16, [480, 900], 1.0, 9); for (let i = 0; i < 9; i++) g.wash(at(0) + 0.03 * dice(i, 1), 'bandpass', [700 + 160 * i, 420], 0.12, 0.13, { side: 0.18 * i - 0.75 }) }],
  // Two hands on the edge of the county, and somebody who weighs nothing pulls himself up.
  [14, (g, at) => { g.pluck(at(0), 45, 0.2, -0.3); g.pluck(at(0.5), 44, 0.2, 0.3); g.ice(at(-0.7), 93, 0.03, 0.5) }],
  [15, (g, at) => { g.reed('bassoon', at(0), 45, 0.9, 0.3, { slide: 9, end: -1, shake: 26 }); g.reed('clarinet', at(0.9), 56, 0.62, 0.17, { slide: 7, end: -2, shake: 34 }); g.strings(at(0), [50, 53, 57], 1.5, 0.028, 800) }],
  // Sniff. Sniff, sniff.
  [18, (g, at) => { for (const [b, v] of [[0, 0.16], [0.55, 0.2], [0.95, 0.26]]) g.wash(at(b), 'bandpass', [900, 1900], 0.13, v, { q: 1.4, rise: 0.09 }); g.reed('clarinet', at(1.1), 69, 0.16, 0.18, { slide: 3, end: 3 }) }],
  // The chocolate lets go, from left to right, and for the first time it is major.
  [19.5, (g, at) => { g.strings(at(0), [50, 57, 62, 66, 69, 74], 1.25, 0.075, 1900, 0.4); g.tuba(at(0), 38, 0.9, 0.13); [98, 93, 90, 86, 93, 90, 86, 81, 90, 86, 81, 78].forEach((n, i) => g.ice(at(i * 0.16), n, 0.05, i * 0.13 - 0.7, 0.9)); g.reed('clarinet', at(1.5), 74, 0.5, 0.16, { slide: 2 }) }],
  [21.4, (g, at) => { g.growl(at(0), 0.42, 0.34); for (const [b, n] of [[1.1, 45], [1.35, 47], [1.6 - 0.02, 49]]) g.tuba(at(b), n, 0.07, 0.2 + 0.05 * b) }],
  ...MEALS.map(({ low, chord, tune }, i): [number, Bar] => [23 + 2 * i, (g, at) => {
    const fat = i / 4; g.slurp(at(0), 0.36, 0.19, -0.6 + 0.3 * i); g.munch(at(1.12), 0.8); g.munch(at(1.5), 1)
    for (const h of [0, 1]) { g.tuba(at(h), low[h], 0.2 + 0.05 * fat, 0.26 + 0.09 * fat, 0); g.drum(at(h), 0.3 + 0.4 * fat, 56); g.brass(at(h + 0.5), chord, 0.085, 0.045 + 0.07 * fat, 1100 + 700 * fat); g.claps(at(h + 0.5), 2 + i * 2, 0.55 + 0.4 * fat) }
    g.play('clarinet', at, tune, { vol: 0.25, dry: 0.7 }); g.play('bassoon', at, tune, { up: -12, vol: 0.26, dry: 0.6 }); if (i > 1) { let b = 0; for (const [n, l] of tune) { g.brass(at(b), i > 2 ? [n, n - 12] : [n - 12], 0.12, 0.08 + 0.03 * fat, 2000); b += l } }
  }]),
  [33, (g, at) => { g.munch(at(0), 1); g.munch(at(0.5), 0.8); g.munch(at(1), 0.55); g.gulp(at(1.55), 0.55) }],
  // Nothing. Then somebody asks, and somebody says no.
  [34.8, (g, at) => { g.wash(at(0), 'bandpass', [300, 420], 1.6, 0.06, { rise: 0.5, q: 1.4 }); g.reed('clarinet', at(0.1), 69, 0.3, 0.2, { end: -2, shake: 30 }); g.pluck(at(1.1), 50, 0.2, 0.3, 0.22); g.pluck(at(1.5), 49, 0.2, 0.3, 0.22); g.reed('clarinet', at(2), 67, 0.42, 0.22, { end: -3, shake: 44 }) }],
  [38, (g, at) => { g.munch(at(0), 0.7); [78, 81, 86].forEach((n, i) => g.ice(at(0.1 + i * 0.3), n, 0.07, 0.3, 1.2)); g.strings(at(0.2), [57, 62, 66, 69], 1.0, 0.05, 1300, 0.3); g.reed('clarinet', at(0.4), 74, 0.36, 0.17, { slide: 2 }) }],
  [39.5, (g, at) => { g.tone(at(0), 420, 1150, at(0.85) - at(0), at(0.9) - at(0), 0.09); g.tone(at(0.85), 1150, 700, at(1.5) - at(0.85), at(1.5) - at(0.85), 0.08) }],
  [41, (g, at) => { g.gulp(at(0), 1.1); g.reed('bassoon', at(0.6), 50, 0.3, 0.2, { slide: 1, shake: 20 }); for (let i = 0; i < 9; i++) g.drum(at(1.05 + i * 0.1), 0.1 + 0.05 * i, 60 + i * 2); g.blow(at(1.05), 45, 0.33, 0.14, { open: 900, from: -7, many: 2 }) }],
  // There.
  [43, (g, at) => {
    g.burp(at(0), 0.55, 0.85); g.drum(at(0.05), 1.2, 44); g.brass(at(0.3), [50, 57, 62, 66, 69], 0.75, 0.15, 2100); g.strings(at(0.3), [62, 66, 69, 74, 78], 1.15, 0.11, 2500, 0.05); g.tuba(at(0.3), 38, 0.6, 0.32); g.wash(at(0.1), 'bandpass', [1500, 420], 0.9, 0.22); g.shout(at(0.55), 0.55, [620, 1150], 0.5, 9, 0.95); [74, 78, 81, 86, 90].forEach((n, i) => g.ice(at(0.4 + i * 0.12), n, 0.06, i * 0.3 - 0.6))
  }],
  // Oh. Pardon.
  [45, (g, at) => { g.reed('bassoon', at(0), 57, 0.09, 0.32); g.reed('bassoon', at(0.4), 54, 0.13, 0.32, { end: -1 }); g.claps(at(0), 6, 0.5); g.claps(at(0.5), 7, 0.6) }],
  [46, (g, at) => { g.tuba(at(0), 50, 0.58, 0.26, -12); g.reed('clarinet', at(0), 74, 0.58, 0.16, { slide: 0, end: 5, shake: 60 }); g.strings(at(0), [57, 61, 67], 0.6, 0.06, 1500, 0.4); for (let i = 0; i < 12; i++) g.drum(at(i * 0.13), 0.08 + 0.03 * i, 70 + 3 * i, 0.3); g.tone(at(1.6), 900, 240, 0.13, 0.15, 0.09) }],
  // Too full to get up.
  [48, (g, at) => {
    g.drum(at(0), 1.1, 40); g.tuba(at(0), 38, 0.42, 0.38); g.tone(at(0), hz(26), hz(26), 0, 0.9, 0.3); g.wash(at(0), 'lowpass', [900, 160], 0.4, 0.4); g.shout(at(0.12), 0.2, [560, 1000], 0.55, 8, 1.15); g.drum(at(1.1), 0.5, 60)
    g.play('clarinet', (b) => at(b + 1), line('69:.33 71:.33 73:.34'), { vol: 0.24, dry: 0.8 }); g.brass(at(2), [50, 57, 62, 66, 69, 74], 0.62, 0.13, 2100); g.strings(at(2), [62, 66, 69, 74, 78, 81], 0.75, 0.1, 2500, 0.04); g.tuba(at(2), 38, 0.55, 0.32); g.drum(at(2), 0.9, 50); g.claps(at(2), 9, 0.9); g.ice(at(2), 86, 0.06); g.ice(at(2.5), 93, 0.05, 0.4)
  }],
]

const bands = new WeakMap<AudioNode, { band: Band; zero: number }>()
/** The music as cues for a show that starts on the first beat. */
export const music = (sound: Sound): [number, () => void][] => SONG.map(([from, bar]) => { const at = from * B; return [at - LEAD, () => sound.patch((a, out, noise) => {
  let b = bands.get(out); if (!b) bands.set(out, (b = { band: build(a, out, noise), zero: -9 }))
  // The clock of the sound is the better one. Follow the show only when the two have really drifted apart.
  const now = a.currentTime + LEAD - at; if (Math.abs(now - b.zero) > 0.06) b.zero = now
  const zero = b.zero; bar(b.band, (k) => Math.max(a.currentTime, zero + at + k * B))
})] })
