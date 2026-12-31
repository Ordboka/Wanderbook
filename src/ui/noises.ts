// What an arrival sounds like. Every noise is a list of moments, at the same `k` as in the drawing (see arrivals.ts):
// each is played when the picture gets there, so a slow start cannot pull the two apart.
import { between, type Foley } from '@/engine/foley'
import { dice } from '@/engine/ease'

/** `f` makes the noise, `s` is how many seconds the whole arrival takes. */
export type Moment = [k: number, play: (f: Foley, s: number) => void]
const each = (n: number, play: (i: number, u: number) => Moment) => Array.from({ length: n }, (_, i) => play(i, n > 1 ? i / (n - 1) : 0))
/** From the left to the right of the screen. */
const side = (u: number) => (u * 2 - 1) * 0.7

const GLASS: [number, number, number][] = [[1, 1, 0.5], [2.32, 0.5, 0.3], [4.25, 0.25, 0.15]]
const IRON: [number, number, number][] = [[1, 1, 0.45], [1.51, 0.7, 0.35], [2.76, 0.5, 0.22], [4.1, 0.3, 0.12]]
const BRASS: [number, number, number][] = [[1, 1, 0.3], [2.1, 0.6, 0.22], [3.4, 0.35, 0.12]]
const STONE: [number, number, number][] = [[1, 1, 0.06], [1.7, 0.6, 0.04], [2.9, 0.3, 0.03]]
const WOOD: [number, number, number][] = [[1, 1, 0.09], [2.6, 0.4, 0.05]]

/** One stroke of a brush full of paint, from this side to the other: the bristles land, drag and leave. The way back sounds higher. */
const stroke = (k: number, back: boolean, dur: number, hz = 1500, vol = 0.13): Moment => [k, (f, s) => {
  const long = dur * s, at = hz * (back ? 1.45 : 1), pan: [number, number] = back ? [0.6, -0.6] : [-0.6, 0.6]
  f.rush([[0, at * 0.7, 0], [0.018, at, vol], [long * 0.55, at * 1.2, vol * 0.45], [long * 0.8, at * 0.9, 0]], { q: 1.6, pan })
  f.rush([[0, 5200, 0], [0.012, 5600, vol * 0.35], [long * 0.5, 6200, 0]], { type: 'highpass', pan })
  f.sing([[0, 190, 0], [0.01, 170, vol * 0.3], [0.06, 120, 0]], { pan: pan[0] })
}]
const strokes = (n: number) => each(n, (i) => stroke((i / n) * 0.72, !!(i % 2), (0.72 / n) * 1.15))
/** Something as wide as half the screen that rolls to the side, and stops there. */
const roll = (k: number, hz: number, vol: number, end = 0.92): Moment[] => [
  [k, (f, s) => { const d = (end - k) * s; f.rush([[0, hz, 0], [d * 0.3, hz * 1.5, vol], [d * 0.8, hz * 1.9, vol], [d, hz, 0]], { type: 'lowpass' }) }],
]
/** Leaves or blossom that the wind picks up, handful after handful, from the right to the left like in the picture. */
const gust = (hz: number, soft: number, dry: number): Moment[] => [
  [0, (f, s) => f.rush([[0, 260, 0], [s * 0.3, 620, 0.05 - dry * 0.04], [s * 0.45, 420, 0.02], [s * 0.65, 900, 0.055 - dry * 0.045], [s * 1.05, 380, 0]], { q: 1.6, pan: [0.4, -0.6] })],
  ...each(17, (i, u): Moment => [0.02 + 0.8 * u, (f) => {
    const pan = 0.6 - 1.2 * u + between(-0.2, 0.2), v = Math.sin(Math.PI * (0.12 + 0.8 * u)), at = hz * between(0.75, 1.3)
    if (dry) { f.rush([[0, at, dry * v], [between(0.05, 0.12), at * 0.8, 0]], { grit: true, rate: between(1.2, 2.2), q: 1.1, pan }); f.click(at * 0.7, dry * v * 0.16, { pan, long: 0.01 }) }
    if (soft) for (let j = 0; j < 3; j++) f.rush([[0, at * 0.5, 0], [0.014, at * 0.6, soft * v * (1 - j * 0.25)], [0.04, at * 0.4, 0]], { q: 1.4, pan, at: j * 0.036 }) // wings, nearly
  }]),
]
/** Wheels over the joints of a railway, in time with how fast the train in the picture goes. */
const wheels = (cars: number, hz: number, vol: number): Moment[] => each(cars * 4, (i) => {
  const far = (i + 1) / (cars * 4)
  return [far ** (1 / 1.7) * 0.97, (f) => { f.thud(vol * 0.55, hz, { pan: -0.2 }); f.hit(hz * 9, vol * 0.18, IRON, { at: 0.07, pan: 0.2 }); f.click(hz * 22, vol * 0.5, { at: 0.07 }) }]
})
/** Where the notes of a white piano key are, from C. */
const WHITE = [0, 2, 4, 5, 7, 9, 11]

const list = {
  rain: [
    [0, (f, s) => {
      f.rush([[0, 3200, 0], [0.12, 3400, 0.06], [s * 0.55, 3000, 0.05], [s * 1.1, 2200, 0]], { type: 'highpass' })
      f.rush([[0, 2600, 0], [0.1, 2600, 0.24], [s * 0.6, 2200, 0.2], [s, 1700, 0]], { grit: true, rate: 1.5 })
    }],
    ...each(9, (i): Moment => [0.06 + i * 0.09, (f) => f.drip(between(900, 2100), 0.035, { pan: between(-0.7, 0.7) })]),
  ],
  frost: [
    [0, (f, s) => f.rush([[0, 5200, 0], [0.15, 5600, 0.3], [s * 0.7, 6800, 0.2], [s, 7000, 0]], { grit: true, rate: 1.2, q: 2 })],
    ...each(11, (i, u): Moment => [0.05 + u * 0.72, (f) => f.hit(2100 + 420 * [0, 2, 4, 1, 5, 3, 6, 2, 7, 4, 8][i], 0.022, GLASS, { pan: side(dice(i, 4)) })]),
  ],
  finger: [ // a heart in the damp on a window, and four wipes with a sleeve
    [0.01, (f, s) => f.sing([[0, 1050, 0], [0.05, 1180, 0.03], [s * 0.1, 1480, 0.035], [s * 0.2, 1120, 0.03], [s * 0.3, 1520, 0.035], [s * 0.41, 1080, 0]], { type: 'triangle', shake: [31, 45], band: 1500, q: 2 })],
    ...each(4, (i): Moment => [0.46 + i * 0.125, (f, s) => { const d = s * 0.12, pan: [number, number] = i % 2 ? [0.6, -0.6] : [-0.6, 0.6]; f.rush([[0, 700, 0], [d * 0.4, 1300, 0.12], [d, 800, 0]], { q: 1, pan }); f.sing([[0, 640, 0], [d * 0.5, 820 - i * 40, 0.012], [d, 700, 0]], { type: 'triangle', shake: [38, 60], pan }) }]),
  ],
  snow: [ // it loses its grip, slides, and lands
    [0, (f, s) => { f.rush([[0, 260, 0], [s * 0.3, 480, 0.16], [s * 0.75, 700, 0.14], [s, 300, 0]], { type: 'lowpass' }); f.rush([[0, 1500, 0], [s * 0.3, 2000, 0.13], [s * 0.8, 1300, 0.1], [s, 900, 0]], { grit: true, rate: 2.6 }) }],
    ...each(5, (i): Moment => [[0.52, 0.64, 0.74, 0.86, 0.95][i], (f) => { const pan = between(-0.6, 0.6), v = between(0.07, 0.12); f.thud(v, between(48, 62), { pan }); f.rush([[0, 900, v], [0.16, 400, 0]], { pan }) }]),
  ],
  mist: [[0, (f, s) => { f.rush([[0, 240, 0], [s * 0.4, 520, 0.13], [s * 0.7, 640, 0.1], [s * 1.2, 300, 0]], { q: 1.4, pan: [-0.4, 0.5] }); f.rush([[0, 900, 0], [s * 0.5, 1400, 0.03], [s * 1.1, 800, 0]], { q: 2, pan: [0.5, -0.5] }) }],
    ...each(4, (i): Moment => [[0.3, 0.52, 0.66, 0.9][i], (f) => f.drip(between(700, 1500), 0.035, { pan: between(-0.6, 0.6) })])],
  foghorn: [ // somewhere out there is a ship
    [0, (f, s) => f.rush([[0, 240, 0], [s * 0.4, 480, 0.1], [s * 1.2, 260, 0]], { q: 1.2, pan: [-0.4, 0.4] })],
    [0.08, (f) => { for (const [hz, v] of [[98, 0.07], [98.7, 0.06], [147, 0.03]]) f.sing([[0, hz * 0.96, 0], [0.16, hz, v], [0.95, hz, v], [1.25, hz * 0.93, 0]], { type: 'sawtooth', band: 260, q: 0.8, pan: -0.25 }) }],
  ],
  storks: [ // no voice at all: they clatter their bills
    [0, (f, s) => f.rush([[0, 260, 0], [s * 0.4, 520, 0.09], [s * 1.1, 300, 0]], { q: 1.2, pan: [-0.4, 0.4] })],
    [0.16, (f) => { let at = 0; for (let i = 0; i < 26; i++) { const v = 0.05 * sin3(i / 25); f.hit(1150 + 260 * (i / 25), v, WOOD, { at, pan: 0.3 }); f.click(2600, v * 1.4, { at, pan: 0.3 }); at += 0.075 - 0.03 * (i / 25) } }],
  ],
  gulls: [
    [0, (f, s) => { f.rush([[0, 240, 0], [s * 0.4, 520, 0.1], [s * 1.2, 280, 0]], { q: 1.2, pan: [-0.4, 0.4] }); f.rush([[0, 500, 0], [s * 0.5, 1100, 0.05], [s * 1.1, 600, 0]], { q: 0.5 }) }],
    ...each(7, (i): Moment => [[0.12, 0.27, 0.4, 0.5, 0.58, 0.66, 0.84][i], (f) => { const up = between(0.93, 1.07), v = [0.1, 0.12, 0.12, 0.1, 0.08, 0.06, 0.05][i]; f.sing([[0, 640 * up, 0], [0.03, 900 * up, v], [0.08, 1130 * up, v], [0.18, 1010 * up, v], [0.3, 700 * up, 0]], { type: 'sawtooth', band: 1500, pan: i < 6 ? 0.35 : -0.5 }) }]),
  ],
  cows: [ // bells on a pasture that is still hidden
    [0, (f, s) => f.rush([[0, 260, 0], [s * 0.4, 520, 0.09], [s * 1.1, 300, 0]], { q: 1.2, pan: [-0.4, 0.4] })],
    ...each(7, (i): Moment => [[0.06, 0.2, 0.28, 0.45, 0.6, 0.67, 0.86][i], (f) => { const [hz, pan] = [[610, -0.5], [735, 0.4], [520, 0.1]][i % 3]; f.hit(hz, 0.05, [[1, 1, 0.35], [1.48, 0.8, 0.25], [2.53, 0.5, 0.14], [3.7, 0.3, 0.08]], { pan }) }]),
  ],
  mirrors: [
    ...each(3, (i): Moment => [0.02 + i * 0.09, (f) => f.hit([1568, 1976, 2349][i], 0.05, [[1, 1, 1.1], [2, 0.3, 0.6], [3.01, 0.2, 0.3]], { pan: 0.1 + i * 0.25 })]),
    [0.4, (f, s) => { const d = s * 0.75; for (const [i, hz] of [196, 294, 392, 494].entries()) f.sing([[0, hz, 0], [d * 0.55, hz, 0.03], [d, hz, 0]], { type: 'triangle', pan: i * 0.3 - 0.45 }) }],
  ],
  aurora: [
    [0, (f, s) => {
      for (const [i, hz] of [330, 415, 494, 622, 831].entries()) f.sing([[0, hz * 0.98, 0], [s * (0.2 + i * 0.07), hz, 0.022], [s * 0.7, hz * 1.01, 0.018], [s * 1.15, hz * 1.03, 0]], { shake: [3.1 + i * 0.7, 14], pan: i * 0.3 - 0.6 })
      f.rush([[0, 2400, 0], [s * 0.45, 5200, 0.03], [s, 7600, 0]], { q: 6, pan: [-0.7, 0.7] })
      f.rush([[0, 5200, 0], [s * 0.5, 3000, 0.03], [s, 6000, 0]], { q: 7, pan: [0.7, -0.7] })
    }],
  ],
  falls: [ // a wall of water that runs dry
    [0, (f, s) => { f.rush([[0, 900, 0], [0.08, 1100, 0.2], [s * 0.4, 1300, 0.12], [s * 0.75, 1900, 0.03], [s, 2400, 0]], { q: 0.4 }); f.rush([[0, 180, 0], [0.08, 200, 0.2], [s * 0.5, 160, 0]], { type: 'lowpass' }) }],
    ...each(8, (i): Moment => [0.56 + i * 0.058, (f) => f.drip(between(600, 1500), 0.05, { pan: between(-0.7, 0.7) })]),
  ],
  bubbles: [ // under water, and then up through the surface
    [0, (f, s) => f.rush([[0, 160, 0], [0.1, 190, 0.3], [s * 0.7, 320, 0.26], [s * 0.86, 2600, 0.12], [s * 1.15, 900, 0]], { type: 'lowpass' })],
    ...each(14, (i, u): Moment => [0.03 + u * 0.72, (f) => { const hz = between(260, 700) * (1 + u * 0.7); f.sing([[0, hz * 0.7, 0], [0.012, hz * 0.8, 0.06], [0.07, hz * 1.4, 0.03], [0.1, hz * 1.6, 0]], { pan: between(-0.6, 0.6) }) }]),
    [0.72, (f) => f.rush([[0, 700, 0], [0.09, 2100, 0.15], [0.3, 1700, 0.06], [0.55, 1100, 0]], { q: 0.5 })],
  ],
  wave: [ // back down the beach, and the pebbles roll after it
    [0, (f, s) => f.rush([[0, 380, 0.03], [0.14, 640, 0.15], [s * 0.35, 900, 0.09], [s * 0.7, 2300, 0.045], [s * 1.1, 3400, 0]], { q: 0.6 })],
    ...each(30, (i, u): Moment => [0.12 + 0.8 * u ** 0.9, (f) => f.hit(900 + 1500 * dice(i, 3), 0.13 * Math.sin(Math.PI * (0.15 + 0.8 * u)) * (0.4 + 0.6 * dice(i, 4)), STONE, { pan: side(dice(i, 5)) })]),
    [0.55, (f, s) => f.rush([[0, 6000, 0], [0.1, 6200, 0.3], [s * 0.5, 7000, 0]], { type: 'highpass', grit: true, rate: 1.4 })],
  ],
  whirl: [
    [0, (f, s) => { f.rush([[0, 380, 0], [0.12, 420, 0.13], [s * 0.6, 760, 0.12], [s, 420, 0]], { q: 1.5 }); f.rush([[0, 150, 0], [0.15, 170, 0.2], [s, 130, 0]], { type: 'lowpass' }) }],
    ...each(15, (i, u): Moment => [0.95 * u ** 0.7, (f) => { const hz = 420 - 210 * u + between(-30, 30), a = u * 14; f.sing([[0, hz * 1.3, 0], [0.02, hz, 0.075], [0.07, hz * 0.8, 0.05], [0.12, hz * 1.35, 0]], { pan: Math.sin(a) * 0.6 }) }]),
  ],
  wood: [...roll(0.1, 150, 0.2), [0.02, (f) => f.click(900, 0.12)], [0.14, (f) => f.creak(0.8, 22, 40, 0.07, { band: 620 })], ...each(7, (i): Moment => [0.18 + i * 0.105, (f) => f.hit(230 + 45 * (i % 3), 0.17, WOOD, { pan: i % 2 ? 0.4 : -0.4 })]), [0.93, (f) => { f.thud(0.12, 66, { pan: -0.4 }); f.thud(0.12, 72, { pan: 0.4 }) }]],
  metro: [ // the air goes out of the doors, they slide, and they are open
    [0.02, (f) => f.rush([[0, 4200, 0], [0.02, 4600, 0.09], [0.16, 3400, 0.05], [0.3, 2600, 0]], { type: 'highpass' })],
    [0.17, (f) => { f.thud(0.07, 95); f.click(1700, 0.08) }],
    [0.2, (f, s) => { const d = s * 0.72; f.rush([[0, 500, 0], [d * 0.2, 900, 0.09], [d * 0.8, 1050, 0.08], [d, 600, 0]], { q: 1.3 }); f.sing([[0, 120, 0], [d * 0.3, 205, 0.03], [d * 0.8, 215, 0.03], [d, 130, 0]], { type: 'sawtooth', band: 420, q: 1 }) }],
    [0.92, (f) => { f.thud(0.12, 84); f.click(1200, 0.1, { at: 0.02 }) }],
  ],
  steel: [
    [0, (f) => { f.thud(0.11, 58); f.hit(210, 0.07, [[1, 1, 0.9], [1.58, 0.7, 0.7], [2.92, 0.5, 0.4], [4.6, 0.3, 0.2]]) }],
    ...roll(0.12, 160, 0.34),
    [0.14, (f, s) => f.sing([[0, 74, 0], [0.2, 88, 0.05], [s * 0.65, 92, 0.05], [s * 0.8, 70, 0]], { type: 'sawtooth', band: 330, q: 1.4, shake: [23, 30] })],
    [0.93, (f) => { f.thud(0.14, 50); for (const [hz, pan] of [[165, -0.4], [182, 0.4]]) f.hit(hz, 0.06, IRON, { pan }) }],
  ],
  lock: [ // the gates of a canal: water first, then very old wood
    [0, (f, s) => { f.rush([[0, 500, 0], [0.2, 800, 0.09], [s * 0.7, 1100, 0.08], [s * 1.1, 700, 0]], { q: 0.5 }); f.rush([[0, 140, 0], [0.2, 160, 0.2], [s, 130, 0]], { type: 'lowpass' }) }],
    [0.12, (f, s) => f.creak(s * 0.75, 15, 27, 0.14, { band: 330 })],
    ...each(6, (i): Moment => [0.4 + i * 0.11, (f) => f.drip(between(450, 900), 0.05, { pan: between(-0.6, 0.6) })]),
  ],
  latch: [ // a red front door
    [0, (f) => { f.click(2300, 0.12); f.hit(880, 0.03, BRASS, { at: 0.05 }); f.click(1500, 0.14, { at: 0.07 }) }],
    [0.14, (f, s) => f.creak(s * 0.62, 34, 74, 0.075, { band: 950 })],
    [0.88, (f) => f.thud(0.1, 85)],
  ],
  warehouse: [ // iron on old timber, and hinges that have had three hundred winters
    [0, (f) => { f.hit(390, 0.06, IRON, { pan: 0.15 }); f.hit(415, 0.04, IRON, { at: 0.1, pan: 0.15 }); f.thud(0.1, 62, { at: 0.02 }) }],
    [0.12, (f, s) => { f.creak(s * 0.66, 17, 38, 0.1, { band: 390, pan: -0.4 }); f.creak(s * 0.5, 24, 31, 0.08, { band: 560, pan: 0.4, at: 0.16 }) }],
    [0.9, (f) => f.thud(0.13, 54)],
  ],
  velvet: [ // rings along a rail, and a lot of heavy cloth, pulled three times
    ...each(3, (i): Moment => [0.06 + i * 0.28, (f, s) => { const d = s * 0.3; f.rush([[0, 260, 0], [d * 0.25, 620 + i * 90, 0.17], [d * 0.7, 420, 0.06], [d, 260, 0]], { q: 0.9 }) }]),
    ...each(26, (i, u): Moment => [0.08 + 0.82 * u, (f) => { const pan = (i % 2 ? 1 : -1) * (0.1 + 0.6 * u); f.hit(2500 + 900 * dice(i, 2), 0.03 * (0.6 + 0.4 * Math.cos(u * 18)), BRASS, { pan }); f.click(4200, 0.03, { pan, long: 0.008 }) }]),
  ],
  tin: [ // a key that goes round, and metal that bends
    ...each(12, (i): Moment => [0.05 + i * 0.073, (f) => { f.click(3100, 0.05); f.hit(1250 + i * 35, 0.018, BRASS, { at: 0.012 }) }]),
    [0.04, (f, s) => { f.creak(s * 0.84, 48, 96, 0.024, { band: 1500 }); f.rush([[0, 2600, 0], [s * 0.3, 3400, 0.03], [s * 0.85, 4300, 0.03], [s * 0.9, 4300, 0]], { q: 3 }) }],
    [0.93, (f) => f.hit(740, 0.05, [[1, 1, 0.5], [1.63, 0.8, 0.4], [2.71, 0.6, 0.3], [4.4, 0.4, 0.16]])],
  ],
  paper: [ // stiff paper that wants to roll up, and does
    ...each(20, (i, u): Moment => [0.13 + 0.76 * u ** 0.75, (f) => { const hz = 1500 + 1700 * u; f.rush([[0, hz, 0.75], [0.035, hz * 1.4, 0.2], [0.07, hz, 0]], { grit: true, rate: between(1.3, 2.4), q: 0.9, pan: between(-0.4, 0.4) }); f.rush([[0, hz * 0.6, 0], [0.008, hz * 0.7, 0.05 + 0.05 * u], [0.03, hz * 0.5, 0]], { q: 1.5 }) }]),
    [0.93, (f) => { f.rush([[0, 1700, 0.22], [0.05, 900, 0]], { q: 0.8 }); f.hit(320, 0.06, WOOD) }],
  ],
  porthole: [ // the screw, the hinge, and there is the sea
    [0, (f) => { f.creak(0.22, 60, 90, 0.022, { band: 1500 }); f.hit(520, 0.05, BRASS, { at: 0.24 }); f.thud(0.06, 90, { at: 0.24 }) }],
    [0.24, (f, s) => { f.rush([[0, 320, 0], [s * 0.35, 900, 0.13], [s * 0.7, 1500, 0.08], [s * 1.1, 900, 0]], { q: 0.5 }); f.creak(0.3, 70, 50, 0.012, { band: 1900 }) }],
  ],
  whale: [ // clicks, as a sperm whale does when it looks for something
    [0, (f, s) => f.rush([[0, 170, 0], [0.15, 210, 0.24], [s * 0.7, 320, 0.2], [s * 1.1, 200, 0]], { type: 'lowpass' })],
    ...each(12, (i, u): Moment => [0.04 + 0.86 * u ** 0.75, (f) => { f.click(2100, 0.16, { long: 0.012, pan: side(0.2 + 0.6 * u) }); f.click(900, 0.12, { long: 0.02, pan: side(0.2 + 0.6 * u) }) }]),
  ],
  hollow: [ // wind through a hole in a mountain
    [0, (f, s) => { f.rush([[0, 330, 0], [s * 0.3, 430, 0.34], [s * 0.6, 540, 0.34], [s * 1.1, 380, 0]], { q: 14 }); f.rush([[0, 500, 0], [s * 0.4, 640, 0.18], [s * 1.05, 560, 0]], { q: 16 }); f.rush([[0, 300, 0], [s * 0.6, 900, 0.09], [s * 1.1, 500, 0]], { q: 0.5 }) }],
  ],
  tiles: each(20, (i, u): Moment => [0.04 + 0.74 * u ** 0.8, (f) => { const pan = side(dice(i, 5)); f.hit(1500 + 900 * dice(i, 2), 0.045, STONE, { pan }); f.click(3400, 0.035, { pan }) }]),
  glass: [ // panes in lead, one after the other
    ...each(18, (i, u): Moment => [0.04 + 0.78 * u ** 0.8, (f) => f.hit([1047, 1319, 1568, 1760, 2093, 2637][Math.floor(dice(i, 3) * 6)], 0.028, GLASS, { pan: side(dice(i, 5)) })]),
  ],
  panes: [ // the same, but these come down
    ...each(20, (i, u): Moment => [0.06 + 0.8 * u ** 0.8, (f) => { const pan = side(dice(i, 5)); f.hit(1700 + 2600 * dice(i, 3), 0.026, [[1, 1, 0.22], [1.47, 0.7, 0.16], [2.63, 0.5, 0.1]], { pan }); if (i % 3 === 0) f.rush([[0, 5200, 0.14], [0.12, 6500, 0]], { grit: true, rate: 2.5, pan }) }]),
  ],
  ice: [ // it cracks far down before anything moves
    [0, (f) => { f.sing([[0, 900, 0], [0.006, 700, 0.09], [0.12, 170, 0.05], [0.4, 70, 0]]); f.rush([[0, 2600, 0.25], [0.1, 900, 0]]) }],
    ...each(13, (i, u): Moment => [0.12 + 0.74 * u, (f) => { const pan = side(dice(i, 5)); f.hit(620 + 900 * dice(i, 2), 0.045, [[1, 1, 0.12], [1.73, 0.7, 0.09], [3.1, 0.4, 0.06]], { pan }); if (i % 3 === 1) f.thud(0.07, 75, { pan }) }]),
    [0.2, (f, s) => f.rush([[0, 3200, 0], [s * 0.25, 3800, 0.2], [s * 0.75, 3000, 0]], { grit: true, rate: 2 })],
  ],
  petals: gust(2400, 0.07, 0),
  leaves: gust(3000, 0, 0.7),
  branches: [ // twigs that whip back
    ...each(13, (i, u): Moment => [0.05 + 0.72 * u, (f) => { const pan = (i % 2 ? 1 : -1) * between(0.2, 0.7), hz = between(1700, 2900), v = 1 - 0.5 * u; f.rush([[0, hz * 0.6, 0], [0.05, hz, 0.08 * v], [0.15, hz * 0.6, 0]], { q: 1.5, pan }); f.rush([[0, hz * 1.4, 0], [0.03, hz * 1.5, 0.9 * v], [0.13, hz, 0]], { grit: true, rate: 2, pan }) }]),
    ...each(4, (i): Moment => [[0.1, 0.24, 0.43, 0.6][i], (f) => { const pan = i % 2 ? 0.5 : -0.5; f.hit(420 + 130 * i, 0.16, WOOD, { pan }); f.click(1800, 0.2, { pan }) }]),
  ],
  jungle: [ // big wet leaves in a glasshouse
    ...each(6, (i): Moment => [0.04 + i * 0.125, (f) => f.rush([[0, 420, 0], [0.09, 1150, 0.12], [0.34, 480, 0]], { q: 0.9, pan: i % 2 ? [0.2, 0.7] : [-0.2, -0.7] })]),
    ...each(8, (i): Moment => [0.1 + i * 0.105, (f) => f.drip(between(700, 1700), 0.04, { pan: between(-0.6, 0.6) })]),
  ],
  straw: [ // dry stalks that knock against each other, wider and wider apart
    ...each(24, (i, u): Moment => [0.02 + 0.8 * u, (f) => { const pan = (i % 2 ? 1 : -1) * (0.05 + 0.75 * u), v = 1 - 0.6 * u; f.rush([[0, 3400, 0.8 * v], [0.05, 4200, 0.3 * v], [0.1, 3000, 0]], { grit: true, rate: 2.4, q: 1.4, pan }); f.hit(1300 + 700 * dice(i, 2), 0.02 * v, WOOD, { pan }) }]),
    ...each(4, (i): Moment => [0.04 + i * 0.2, (f, s) => { const d = s * 0.22; f.rush([[0, 1300, 0], [d * 0.4, 2900, 0.05], [d, 1500, 0]], { q: 1.6, pan: i % 2 ? [0.1, 0.6] : [-0.1, -0.6] }) }]),
  ],
  train: [
    [0.02, (f) => { for (const hz of [466, 554, 698]) f.sing([[0, hz * 0.96, 0], [0.06, hz, 0.022], [0.36, hz, 0.022], [0.5, hz * 0.95, 0]], { type: 'triangle', pan: -0.3 }) }],
    [0, (f, s) => f.rush([[0, 120, 0], [s * 0.4, 200, 0.16], [s * 0.85, 420, 0.26], [s * 1.15, 200, 0]], { type: 'lowpass', pan: [0.2, -0.5] })],
    ...wheels(4, 78, 0.12),
  ],
  ore: [ // a long, heavy one
    [0.02, (f) => { for (const [i, hz] of [130, 165].entries()) f.hit(hz, 0.09, IRON, { at: i * 0.12, pan: i * 0.8 - 0.4 }) }],
    [0, (f, s) => { f.rush([[0, 80, 0], [s * 0.4, 130, 0.3], [s * 0.85, 240, 0.42], [s * 1.15, 120, 0]], { type: 'lowpass', pan: [0.2, -0.5] }); f.creak(s * 0.55, 60, 120, 0.02, { band: 1300 }) }],
    ...wheels(4, 52, 0.16),
  ],
  rock: [ // it splits, and then the little stones come
    [0, (f) => { f.rush([[0, 1800, 0.34], [0.05, 700, 0.16], [0.22, 200, 0]], { q: 0.5 }); f.thud(0.17, 46) }],
    [0.06, (f, s) => f.rush([[0, 90, 0], [s * 0.2, 130, 0.42], [s * 0.7, 110, 0.32], [s, 70, 0]], { type: 'lowpass' })],
    [0.08, (f, s) => f.rush([[0, 900, 0], [s * 0.2, 1200, 0.3], [s * 0.75, 800, 0]], { grit: true, rate: 1.1 })],
    ...each(10, (i, u): Moment => [0.18 + 0.5 * u ** 1.2, (f) => f.hit(700 + 700 * dice(i, 3), 0.05 * (1 - u * 0.5), STONE, { pan: side(0.35 + 0.3 * dice(i, 4)) })]),
  ],
  brush: strokes(6),
  /** For seven rows and for nine. */
  brush7: strokes(7),
  brush9: strokes(9),
  ochre: each(6, (i): Moment => [(i / 6) * 0.72, (f, s) => { const d = 0.125 * s, pan: [number, number] = i % 2 ? [0.6, -0.6] : [-0.6, 0.6], hz = i % 2 ? 1250 : 900; f.rush([[0, hz, 0], [0.015, hz * 1.1, 1.1], [d * 0.7, hz * 0.9, 0.7], [d, hz * 0.7, 0]], { grit: true, rate: 1.7, pan }); f.rush([[0, hz * 0.6, 0], [0.02, hz * 0.7, 0.11], [d * 0.8, hz * 0.5, 0]], { q: 2.5, pan }) }]), // red earth, rubbed onto rough stone
  pencil: each(9, (i): Moment => [(i / 9) * 0.72, (f, s) => { const d = 0.08 * s, pan: [number, number] = i % 2 ? [0.5, -0.5] : [-0.5, 0.5]; f.click(1500, 0.05, { pan: pan[0] }); for (let j = 0; j < 4; j++) f.rush([[0, 2700, 0], [d * 0.08, 3500 + 500 * (j % 2), 0.1], [d * 0.24, 2700, 0]], { q: 3, pan, at: (j * d) / 4 }) }]), // back and forth, as anybody shades a drawing
  wool: [ // one stitch after the other lets go, faster and faster
    ...each(46, (i, u): Moment => [0.03 + 0.92 * u ** 0.8, (f) => f.click(1300 + 900 * u + 260 * (i % 2), 0.05 + 0.02 * dice(i, 2), { long: 0.022, pan: Math.sin(i * 0.55) * 0.6 })]),
    [0.02, (f, s) => f.rush([[0, 1600, 0], [s * 0.4, 2300, 0.03], [s * 0.93, 3600, 0.04], [s * 0.97, 3600, 0]], { q: 1.6 })],
  ],
  match: [
    [0.06, (f, s) => { const d = s * 0.18; f.rush([[0, 2400, 0], [d * 0.2, 3000, 0.16], [d * 0.9, 4300, 0.2], [d, 4300, 0]], { q: 1.2, pan: [-0.25, 0] }); f.rush([[0, 3500, 0], [d * 0.4, 4200, 0.3], [d, 4200, 0]], { grit: true, rate: 4 }) }],
    [0.24, (f) => { f.rush([[0, 900, 0], [0.03, 2600, 0.24], [0.16, 1300, 0.12], [0.5, 600, 0.03], [1, 420, 0]], { q: 0.5 }); f.thud(0.05, 90) }],
    [0.36, (f, s) => f.rush([[0, 2100, 0], [0.1, 2100, 0.22], [s * 0.45, 1700, 0.14], [s * 0.68, 1500, 0]], { grit: true, rate: 0.7 })],
  ],
  mine: [ // steps, a drop, and a pick somewhere further in
    [0, (f, s) => f.rush([[0, 110, 0], [0.3, 130, 0.16], [s * 0.7, 150, 0.12], [s, 110, 0]], { type: 'lowpass' })],
    ...each(3, (i): Moment => [[0.05, 0.31, 0.5][i], (f) => { const hz = [1250, 940, 1420][i]; for (let j = 0; j < 3; j++) f.drip(hz, 0.055 * 0.4 ** j, { at: j * 0.17, pan: [-0.5, 0.5, 0.1][i] }) }]),
    ...each(3, (i): Moment => [0.14 + i * 0.16, (f) => { f.hit(1480, 0.025, IRON, { pan: 0.45 }); f.hit(1480, 0.009, IRON, { at: 0.2, pan: -0.4 }) }]),
    [0.6, (f, s) => f.rush([[0, 300, 0], [s * 0.25, 1000, 0.08], [s * 0.45, 700, 0]], { q: 0.6 })],
  ],
  scanner: [ // the houses are called Barcode, after all
    ...each(5, (i): Moment => [0.06 + i * 0.17, (f) => { f.sing([[0, 1960, 0], [0.004, 1960, 0.035], [0.085, 1960, 0.035], [0.095, 1960, 0]], { type: 'square', band: 2100, q: 0.8, pan: side(i / 4) }); f.click(700, 0.05, { at: 0.1, pan: side(i / 4) }) }]),
  ],
  piano: each(16, (i, u): Moment => [0.01 + 0.66 * u * (15 / 16), (f) => { const hz = 440 * 2 ** ((60 + 12 * Math.floor(i / 7) + WHITE[i % 7] - 69) / 12), pan = side(u); f.hit(hz, 0.05, [[1, 1, 0.75], [2, 0.45, 0.5], [3, 0.22, 0.3], [4.02, 0.12, 0.2]], { pan }); f.click(260, 0.03, { pan }) }]),
  clock: [ // it goes faster than a clock should
    ...each(12, (i): Moment => [0.02 + i * 0.073, (f) => { f.click(i % 2 ? 1900 : 2600, 0.13, { long: 0.012 }); f.hit(i % 2 ? 640 : 860, 0.035, WOOD) }]),
    [0.93, (f) => f.hit(1175, 0.045, [[1, 1, 1], [2.4, 0.5, 0.6], [4.1, 0.25, 0.3]])],
  ],
  present: [
    [0.08, (f, s) => { const d = s * 0.32; f.rush([[0, 1700, 0], [d * 0.3, 2500, 0.09], [d * 0.9, 4600, 0.08], [d, 4600, 0]], { q: 3, pan: [-0.3, 0.4] }) }],
    ...each(16, (i, u): Moment => [0.36 + 0.5 * u ** 1.1, (f) => { const hz = between(1800, 3600), v = [1, 0.5, 0.35, 0.7][i % 4]; f.rush([[0, hz, 1.2 * v], [0.03, hz * 0.8, 0.5 * v], [0.11, hz * 0.7, 0]], { grit: true, rate: between(1.4, 2.6), pan: side(dice(i, 2)) }); f.rush([[0, hz * 0.5, 0], [0.008, hz * 0.7, 0.07 * v], [0.05, hz * 0.4, 0]], { q: 0.9, pan: side(dice(i, 2)) }) }]),
  ],
  chute: [ // the cloth fills with a clap, and is gone
    [0.02, (f) => { f.thud(0.12, 74); f.rush([[0, 900, 0.2], [0.09, 420, 0]], { q: 0.6 }) }],
    [0.06, (f, s) => f.rush([[0, 300, 0], [s * 0.3, 700, 0.1], [s * 0.7, 1500, 0.08], [s * 1.05, 2300, 0]], { q: 0.6 })],
    ...each(9, (i): Moment => [0.16 + i * 0.075, (f) => f.rush([[0, 520, 0], [0.012, 640, 0.45 * (1 - i / 11)], [0.05, 380, 0]], { pan: i % 2 ? 0.4 : -0.4 })]),
  ],
  laces: [
    ...each(5, (i): Moment => [0.06 + i * 0.055, (f) => { const pan = i % 2 ? 0.3 : -0.3; f.rush([[0, 1500 + i * 180, 0], [0.05, 2400 + i * 250, 0.14], [0.13, 3600 + i * 250, 0.07], [0.15, 3600, 0]], { q: 2.5, pan }); f.click(1700, 0.06, { at: 0.14, pan }) }]),
    [0.42, (f, s) => { f.creak(s * 0.4, 30, 52, 0.045, { band: 420, pan: -0.3 }); f.creak(s * 0.34, 36, 58, 0.035, { band: 560, pan: 0.3, at: 0.1 }); f.rush([[0, 500, 0], [s * 0.2, 750, 0.06], [s * 0.5, 480, 0]]) }],
  ],
} satisfies Record<string, Moment[]>
function sin3(u: number) { return Math.sin(Math.PI * Math.min(1, u * 0.85 + 0.12)) ** 0.7 }

export type Noise = keyof typeof list
export const noises: Record<Noise, Moment[]> = list
for (const all of Object.values(noises)) all.sort((a, b) => a[0] - b[0])
/** Times this, so that all of them are about as loud. Measured, not guessed. */
export const loud: Partial<Record<Noise, number>> = {
  rain: 0.7, finger: 1.5, snow: 0.8, mist: 1.9, foghorn: 1.6, storks: 1.8, gulls: 0.9, cows: 1.4, mirrors: 1.3, aurora: 1.1, falls: 0.6, bubbles: 0.5,
  wave: 0.7, whirl: 0.8, wood: 0.6, metro: 0.7, steel: 0.6, lock: 0.9, latch: 0.9, warehouse: 0.9, velvet: 1.1, tin: 1.1, paper: 0.7, porthole: 0.8,
  whale: 1.1, hollow: 1.2, tiles: 2, glass: 1.7, panes: 2, petals: 3, leaves: 1.1, branches: 0.5, jungle: 1.5, straw: 1.1, train: 0.8, ore: 0.8,
  rock: 1.1, brush: 1.4, brush7: 1.4, brush9: 1.4, ochre: 0.7, pencil: 3, wool: 2.1, match: 0.5, mine: 1.5, scanner: 1.2, piano: 1.1, clock: 1.2,
  present: 0.6, chute: 0.9, laces: 1.8,
}
