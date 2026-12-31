// The sound of the celebration: strings that are plucked and sent through an amplifier that is much too small for them, drums, an accordion and a choir of neighbours.
// Trønderrock is folk music and hard rock in one, and so is this: the tune is played once on the accordion with boots on the planks, and then again with the power on.
import type { Sound } from '@/engine/sound'

/** Seconds per beat, and beats in the whole song. */
export const B = 0.36, BEATS = 24
/** The beats on which everybody shouts, for whoever has to open their mouth. */
export const HEI = [7, 13, 15, 17, 19, 22, 22.63, 23, 29]
/** Sounds are ordered this long before they are heard, or drums would wait for the next picture. */
const LEAD = 0.12
const hz = (n: number) => 440 * 2 ** ((n - 69) / 12), cents = (c: number) => 2 ** (c / 1200)
/** Notes between the beats come late. That is what makes people stamp their feet. */
const swing = (b: number) => (Math.abs((b % 1) - 0.5) < 0.01 ? b + 0.13 : b)

type Out = AudioNode
interface Pluck { len: number; vol?: number; mute?: boolean; /** Pushed up to pitch from this many semitones below. */ bend?: number; /** And where it goes afterwards, in semitones. */ dive?: number }

function build(a: BaseAudioContext, out: Out, noise: AudioBuffer) {
  const gain = (v: number, to: Out) => { const g = a.createGain(); g.gain.value = v; g.connect(to); return g }
  const filter = (type: BiquadFilterType, f: number, to: Out, { q = 0.7, db = 0 } = {}) => { const n = a.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; n.gain.value = db; n.connect(to); return n }
  const pan = (p: number, to: Out) => { const n = a.createStereoPanner(); n.pan.value = p; n.connect(to); return n }
  const curve = (f: (x: number) => number) => Float32Array.from({ length: 2049 }, (_, i) => f(i / 1024 - 1))
  const bend = (drive: number, to: Out, over: OverSampleType = '4x') => { const w = a.createWaveShaper(); w.curve = curve((x) => (Math.tanh(drive * x + 0.25) - Math.tanh(0.25)) * 0.9); w.oversample = over; w.connect(to); return w }
  const mix = gain(0.56, out)

  // ---------- strings ----------
  const strings = new Map<string, { buffer: AudioBuffer; rate: number }>()
  /** A string as physics has it (Karplus and Strong): a handful of noise that runs round and round, and gets softer every time. */
  function string(n: number, mute: boolean, take: number) {
    const key = `${n} ${mute} ${take}`, old = strings.get(key); if (old) return old
    const sr = a.sampleRate, N = Math.floor(sr / hz(n)), soft = mute ? 0.5 : 0.28, keep = mute ? 0.93 ** (hz(45) / hz(n)) : 0.9975, buffer = a.createBuffer(1, Math.ceil(sr * (mute ? 0.5 : 3.4)), sr), d = buffer.getChannelData(0)
    let seed = n * 7919 + take * 104729, low = 0
    for (let i = 0; i < N; i++) { seed = (seed * 16807) % 2147483647; low += (mute ? 0.35 : 0.65) * ((seed / 1073741823.5 - 1) - low); d[i] = low }
    const pick = Math.round(N * 0.17); for (let i = N - 1; i >= pick; i--) d[i] -= 0.8 * d[i - pick]
    const mean = d.slice(0, N).reduce((s, v) => s + v, 0) / N; for (let i = 0; i < N; i++) d[i] -= mean
    for (let i = N; i < d.length; i++) d[i] = keep * ((1 - soft) * d[i - N] + soft * (i > N ? d[i - N - 1] : 0))
    let top = 0; for (const v of d) top = Math.max(top, Math.abs(v)); for (let i = 0; i < d.length; i++) d[i] /= top
    const made = { buffer, rate: (hz(n) * (N + soft)) / sr }; strings.set(key, made); return made
  }
  function pluck(to: Out, t: number, n: number, { len, vol = 1, mute = false, bend: up = 0, dive = 0 }: Pluck, take = 0, off = 0) {
    const { buffer, rate } = string(n, mute, take), s = a.createBufferSource(), g = gain(0, to), r = rate * cents(off)
    s.buffer = buffer; s.playbackRate.setValueAtTime(r * cents(-up * 100), t); if (up) s.playbackRate.exponentialRampToValueAtTime(r, t + 0.09); if (dive) { s.playbackRate.setValueAtTime(r, t + 0.12); s.playbackRate.exponentialRampToValueAtTime(r * cents(dive * 100), t + len) }
    g.gain.setValueAtTime(vol, t); g.gain.setValueAtTime(vol, t + len); g.gain.linearRampToValueAtTime(0, t + len + 0.025); s.connect(g); s.start(t); s.stop(t + len + 0.04)
  }

  // ---------- the amplifier in the barn ----------
  /** Too much of everything, and then the paper of an old loudspeaker, which has no treble. */
  const amp = (drive: number, vol: number, to: Out) => { const speaker = filter('highpass', 95, filter('peaking', 2300, filter('peaking', 420, filter('lowpass', 4600, filter('lowpass', 5600, gain(vol, to))), { db: -3 }), { db: 5, q: 0.9 })); return filter('highpass', 120, bend(drive, speaker)) }
  const left = amp(9, 0.175, pan(-0.7, mix)), right = amp(7, 0.175, pan(0.7, mix)), solo = amp(12, 0.19, pan(0.12, mix)), bass = filter('lowpass', 900, bend(2.2, gain(0.36, mix), '2x')), bare = filter('highpass', 500, gain(0.32, mix))
  /** Two people play the same chord, never quite alike. That is what makes it wide. */
  const chord = (t: number, notes: number[], p: Pluck) => notes.forEach((n, i) => { pluck(left, t + i * 0.004, n, { ...p, vol: 0.5 * (p.vol ?? 1) }, 1, -4); pluck(right, t + 0.011 + i * 0.005, n, { ...p, vol: 0.5 * (p.vol ?? 1) }, 2, 5) })
  const low = (t: number, n: number, len: number) => pluck(bass, t, n, { len, vol: 0.8 }, 3)
  const lead = (t: number, n: number, p: Pluck) => pluck(solo, t, n, { vol: 0.8, ...p }, 4)
  /** The guitar before it has any power. */
  const thin = (t: number, notes: number[], len: number, vol = 1) => notes.forEach((n, i) => pluck(bare, t + i * 0.012, n, { len, vol: 0.5 * vol }, 5))

  // ---------- drums ----------
  function tone(t: number, from: number, to: number, fall: number, len: number, vol: number, type: OscillatorType = 'sine') { const o = a.createOscillator(), g = gain(0, mix); o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + fall); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + len); o.connect(g); o.start(t); o.stop(t + len) }
  function wash(t: number, type: BiquadFilterType, f: number, len: number, vol: number, side = 0, q = 0.7) { const s = a.createBufferSource(), g = gain(0, pan(side, mix)); s.buffer = noise; s.loop = true; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + len); s.connect(filter(type, f, g, { q })); s.start(t, (t * 7.3) % 1.7); s.stop(t + len) }
  const kick = (t: number, vol = 1) => { tone(t, 170, 48, 0.07, 0.26, 0.95 * vol); wash(t, 'bandpass', 3200, 0.018, 0.5 * vol) }
  const snare = (t: number, vol = 1) => { tone(t, 260, 175, 0.05, 0.13, 0.42 * vol, 'triangle'); wash(t, 'highpass', 1500, 0.19, 0.42 * vol); wash(t, 'bandpass', 900, 0.09, 0.4 * vol) }
  const hat = (t: number, vol = 1, open = false) => wash(t, 'highpass', 7600, open ? 0.2 : 0.05, 0.2 * vol, 0.35)
  const crash = (t: number, vol = 1, len = 1.7) => { wash(t, 'highpass', 5200, len, 0.26 * vol, -0.35); wash(t, 'bandpass', 3400, len * 0.6, 0.2 * vol, 0.3, 1.4) }
  const tom = (t: number, f: number, side: number) => { tone(t, f * 1.7, f, 0.06, 0.24, 0.6); wash(t, 'bandpass', f * 8, 0.04, 0.35, side) }
  const stick = (t: number) => { tone(t, 1900, 1700, 0.02, 0.05, 0.3, 'triangle'); wash(t, 'bandpass', 2600, 0.03, 0.35, 0, 3) }
  /** A boot on the planks of a trailer. */
  const boot = (t: number, vol = 1) => { tone(t, 120, 62, 0.05, 0.16, 0.6 * vol); wash(t, 'bandpass', 520, 0.05, 0.6 * vol) }
  const clap = (t: number, vol = 1) => [0, 0.011, 0.024].forEach((d, i) => wash(t + d, 'bandpass', 1500 + i * 250, i === 2 ? 0.1 : 0.012, 0.42 * vol, i * 0.3 - 0.3, 1.1))

  // ---------- the accordion ----------
  const reed = a.createPeriodicWave(new Float32Array(26), Float32Array.from({ length: 26 }, (_, n) => (n ? (n % 2 ? 1 : 0.62) / n ** 0.82 : 0))), box = filter('highpass', 230, filter('peaking', 1500, filter('lowpass', 4300, gain(0.62, pan(-0.2, mix))), { db: 4, q: 0.8 }))
  /** Three reeds for every key, and they do not agree. */
  function squeeze(t: number, n: number, len: number, vol = 1) { const g = gain(0, box); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.3 * vol, t + 0.018); g.gain.linearRampToValueAtTime(0.24 * vol, t + len * 0.8); g.gain.linearRampToValueAtTime(0, t + len + 0.03); for (const [f, v] of [[cents(-8), 0.5], [cents(9), 0.5], [0.5, 0.3]]) { const o = a.createOscillator(); o.setPeriodicWave(reed); o.frequency.value = hz(n) * f; o.connect(gain(v, g)); o.start(t); o.stop(t + len + 0.05) } }

  // ---------- the neighbours ----------
  /** “Hei!”, by six people who have not warmed up. Throats, and a mouth that goes from E to I. */
  function hei(t: number, vol = 1, len = 0.3) {
    const all = gain(0, mix), throat = gain(1, bend(2.5, gain(0.5, a.createGain()), 'none')), breath = gain(1, a.createGain()), mouth = ([[540, 330, 1, 6], [1820, 2180, 0.75, 9], [2550, 2900, 0.5, 9]] as const).map(([from, to, v, q]) => { const f = filter('bandpass', from, gain(v, all), { q }); f.frequency.setValueAtTime(from, t + len * 0.45); f.frequency.exponentialRampToValueAtTime(to, t + len); return f })
    for (const f of mouth) { throat.connect(f); breath.connect(f) } all.gain.setValueAtTime(0, t - 0.03); all.gain.linearRampToValueAtTime(2.1 * vol, t + 0.02); all.gain.setValueAtTime(2.1 * vol, t + len * 0.6); all.gain.exponentialRampToValueAtTime(0.001, t + len + 0.12)
    for (const [i, f] of [118, 141, 158, 176, 205, 236].entries()) { const o = a.createOscillator(), s = t + ((i * 5) % 6) * 0.004; o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 0.92, s); o.frequency.linearRampToValueAtTime(f * 1.16, s + 0.09); o.frequency.linearRampToValueAtTime(f * 0.82, t + len + 0.1); const g = gain(0, throat); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(0.28, s + 0.02); o.connect(g); o.start(s); o.stop(t + len + 0.13) }
    const s = a.createBufferSource(), g = gain(0, breath); s.buffer = noise; g.gain.setValueAtTime(1.1, t - 0.03); g.gain.exponentialRampToValueAtTime(0.12, t + 0.05); s.connect(g); s.start(t - 0.03); s.stop(t + len)
  }

  /** What an amplifier says when a cable goes in: a thud, and then it waits. */
  function hum(t: number, len: number) { wash(t, 'bandpass', 700, 0.09, 0.8); tone(t, 90, 50, 0.05, 0.2, 0.8); for (const d of [0.05, 0.09, 0.17]) wash(t + d, 'highpass', 2500, 0.012, 0.35); for (const [f, v] of [[50, 0.05], [100, 0.09], [150, 0.05]]) { const o = a.createOscillator(), g = gain(0, solo); o.type = 'sawtooth'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + len * 0.8); g.gain.linearRampToValueAtTime(0, t + len); o.connect(g); o.start(t); o.stop(t + len) } }
  /** The guitar hears itself in the loudspeaker, and likes it. */
  function howl(t: number, n: number, len: number) { const o = a.createOscillator(), w = a.createOscillator(), g = gain(0, solo), f = hz(n); w.frequency.value = 5.6; w.connect(gain(f * 0.012, o.frequency as unknown as AudioNode)); o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.16, t + len * 0.7); g.gain.linearRampToValueAtTime(0, t + len); o.connect(g); for (const x of [o, w]) { x.start(t); x.stop(t + len) } }
  return { chord, low, lead, thin, kick, snare, hat, crash, tom, stick, boot, clap, squeeze, hei, hum, howl }
}
type Band = ReturnType<typeof build>

// ---------- the song ----------
type Bar = (band: Band, at: (beat: number) => number) => void
/** [note, beats]. In A. */
const TUNE: [n: number, len: number][][] = [
  [[73, 0.5], [76, 0.5], [76, 0.5], [78, 0.5], [76, 0.5], [73, 0.5], [71, 0.5], [69, 0.5]],
  [[74, 0.5], [78, 0.5], [78, 0.5], [81, 0.5], [80, 0.5], [76, 0.5], [71, 0.5], [74, 0.5]],
  [[73, 0.5], [76, 0.5], [74, 0.5], [71, 0.5], [69, 1], [69, 1]],
]
/** The voice below the tune, a third or so down, from the scale of A. */
const under = (n: number) => { const scale = [57, 59, 61, 62, 64, 66, 68, 69, 71, 73, 74, 76, 78, 80, 81]; return scale[scale.indexOf(n) - 2] }
const tune = (bar: number, up: number, play: (n: number, beat: number, len: number, second: number) => void) => { let b = 0; for (const [n, len] of TUNE[bar]) { play(n + up, b, len, under(n) + up); b += len } }

/** Four to the bar on two strings, with the finger that comes down on every other beat. The engine of every barn dance since the electric guitar. */
const boogie = (g: Band, at: (b: number) => number, root: number, from: number, to: number) => { for (let b = from; b < to; b += 0.5) { const step = [7, 7, 9, 9, 10, 10, 9, 9][(b * 2) % 8], down = b % 1 === 0; g.chord(at(b), [root, root + step], { len: (down ? 0.52 : 0.3) * B, vol: down ? 1 : 0.8 }); g.low(at(b), root - 12 + (b % 2 === 1.5 ? 7 : 0), 0.42 * B) } }
const beat = (g: Band, at: (b: number) => number, to = 4) => { for (let b = 0; b < to; b += 0.5) { g.hat(at(b), b % 1 ? 0.65 : 1, b % 4 === 3.5); if (b % 2 === 0 || b === 2.5) g.kick(at(b)); if (b % 2 === 1) g.snare(at(b)) } }
const folk = (n: number, bass: number[]): Bar => (g, at) => { tune(n, 0, (m, b, len, second) => { g.squeeze(at(b), m, len * B * 0.85, 0.7); g.squeeze(at(b), second, len * B * 0.85, 0.4) }); for (let b = 0; b < 4; b++) { g.boot(at(b), b % 2 ? 0.6 : 1); if (b % 2) g.clap(at(b), 0.5); g.thin(at(b + 0.5), [bass[b] + 12, bass[b] + 16, bass[b] + 19], 0.14, 0.5); g.squeeze(at(b), bass[b], 0.16, 0.5) } }
/** The tune with everything on: the accordion, and a guitar that sings along. */
const hook = (g: Band, at: (b: number) => number, n: number, up: number) => tune(n, up, (m, b, len, second) => { g.squeeze(at(b), m, len * B * 0.9, 1.7); g.squeeze(at(b), second, len * B * 0.9, 1.1); g.lead(at(b), m, { len: len * B * 0.95, bend: b === 0 || b === 1.5 ? 2 : 0 }) })

/** When each bar begins, in beats from when the power comes on. */
const SONG: [from: number, bar: Bar][] = [
  [-16, folk(0, [45, 52, 45, 52])], [-12, folk(1, [50, 45, 52, 47])], [-8, folk(2, [45, 52, 45, 45])],
  [-2, (g, at) => { for (const b of [0, 1, 1.5]) g.stick(at(b)); g.stick(at(0.5)) }],
  [0, (g, at) => { g.crash(at(0)); g.chord(at(0), [45, 52, 57, 64], { len: 0.95 * B }); g.low(at(0), 33, 0.9 * B); boogie(g, at, 45, 1, 4); beat(g, at) }],
  [4, (g, at) => { boogie(g, at, 45, 0, 2); beat(g, at, 3); g.chord(at(2), [43, 50, 55], { len: 0.42 * B }); g.low(at(2), 31, 0.4 * B); g.chord(at(2.5), [50, 57, 62], { len: 0.3 * B }); g.low(at(2.5), 38, 0.3 * B); g.chord(at(3), [45, 52, 57], { len: 0.35 * B }); g.low(at(3), 33, 0.4 * B); g.kick(at(3)); g.snare(at(3)); g.hei(at(3), 1); for (const [i, f] of [190, 150, 110].entries()) g.tom(at(3.4 + i * 0.2), f, i * 0.4 - 0.4) }],
  [8, (g, at) => { g.crash(at(0)); boogie(g, at, 45, 0, 4); beat(g, at); hook(g, at, 0, 0) }],
  [12, (g, at) => { boogie(g, at, 50, 0, 2); boogie(g, at, 40, 2, 4); beat(g, at, 3); hook(g, at, 1, 0); g.hei(at(1), 0.7); g.hei(at(3), 0.9); g.kick(at(3)); for (let i = 0; i < 4; i++) g.snare(at(3 + i / 4), 0.5 + i * 0.16) }],
  // Up a tone. No dance band has ever been able to leave that out.
  [16, (g, at) => { g.crash(at(0), 1.1); boogie(g, at, 47, 0, 4); beat(g, at); hook(g, at, 0, 2); g.hei(at(1), 0.85); g.hei(at(3), 0.85) }],
  // The guitar is in the air from the third beat, and can be heard to be.
  [20, (g, at) => { boogie(g, at, 52, 0, 2); beat(g, at, 2); tune(1, 2, (m, b, len, second) => { g.squeeze(at(b), m, len * B * 0.9, 1.7); g.squeeze(at(b), second, len * B * 0.9, 1.1); if (b < 2) g.lead(at(b), m, { len: len * B * 0.95 }) }); g.lead(at(2), 66, { len: 1.95 * B, dive: 17, vol: 0.9 }); for (const b of [2, 2.5, 3]) { g.low(at(b), 30, 0.35 * B); g.kick(at(b)); g.hei(at(b), 0.95, b === 3 ? 0.3 : 0.16) } for (let i = 0; i < 8; i++) g.snare(at(2 + i / 4), 0.3 + i * 0.1) }],
  [24, (g, at) => { g.crash(at(0), 1.3, 2.4); g.crash(at(0) + 0.02, 0.8, 2); g.kick(at(0), 1.1); g.snare(at(0), 1.1); g.chord(at(0), [47, 54, 59, 66, 71], { len: 4.6 * B, vol: 0.9 }); g.low(at(0), 35, 4.6 * B); for (const n of [59, 66, 71, 75]) g.squeeze(at(0), n, 1.9 * B, 0.7); g.howl(at(1), 83, 3.6 * B); for (let i = 0; i < 7; i++) g.tom(at(2.4 + i * 0.3), 100 + (i % 2) * 45, i % 2 - 0.5) }],
  // And one more, for the wink.
  [29, (g, at) => { g.crash(at(0), 1, 0.9); g.kick(at(0), 1.1); g.snare(at(0)); g.chord(at(0), [47, 54, 59, 71], { len: 0.5 * B }); g.low(at(0), 35, 0.5 * B); g.hei(at(0), 1) }],
]

const bands = new WeakMap<AudioNode, { band: Band; zero: number }>()
/** Everything the band plays, as cues for a show where the power comes on at `one`. Three plucks at `alone` that nobody hears, and `plug` is when that changes. */
export function concert(sound: Sound, one: number, alone: number, plug: number): [number, () => void][] {
  const order = (at: number, run: (band: Band, t: number) => void): [number, () => void] => [Math.max(0, at - LEAD), () => sound.patch((a, out, noise) => {
    let b = bands.get(out); if (!b) bands.set(out, (b = { band: build(a, out, noise), zero: -9 }))
    // The clock of the sound is the better one. Follow the show only when the two have really drifted apart.
    const now = a.currentTime + Math.min(at, LEAD) - at; if (Math.abs(now - b.zero) > 0.06) b.zero = now
    run(b.band, Math.max(a.currentTime, b.zero + at))
  })]
  return [
    ...[0, 0.32, 0.64].map((d, i) => order(alone + d, (g, t) => g.thin(t, i === 1 ? [43, 50, 55] : [45, 52, 57], 0.28))), order(plug, (g, t) => g.hum(t, one - plug)),
    ...SONG.map(([from, bar]) => order(one + from * B, (g, t) => bar(g, (b) => t + swing(b) * B))),
  ]
}
