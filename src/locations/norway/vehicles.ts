// The real colours and rough shapes of what runs and sails in Norway today, one place for the whole country.
// Every function draws into a group you already have and points along +x, so the scene keeps its own size, track and motion.
// Old vehicles in the stories (steam trains, trams of 1894, wartime ferries) do not belong here: they are drawn where they are told.
import * as T from 'three'
import { carries } from '@/core/voyage'
import type { Kit } from '@/engine/kit'

type P = T.Object3D
/** So that a vehicle can be found again in a finished scene, to look at it or to test it. */
const tag = (g: P, name: string) => { g.name ||= `vehicle ${name}` }

export type RailLivery = {
  body: string
  roof: string
  /** The front of the first and last carriage, if it is not like the rest. */
  nose?: string
  /** A band along the bottom of the side. */
  skirt?: string
  doors?: string
  /** Doors or a band at both ends of every carriage. */
  ends?: string
  /** A slanting stripe up the side. */
  slash?: string
  /** How far the front leans back: 0 is flat, 1 is an express. */
  rake: number
  /** What it is built like. Without one it is a plain carriage or a tram, and the front follows `rake`. */
  form?: Form
  /** The side between the windows, and a thin line below them. */
  band?: string
  line?: string
}
/** A front from the rails up to the roof: how far behind the tip, how high and how wide, for a train that is 1 high and 1 wide. `glass` is the part of it that is windscreen. */
type Shape = { front: [back: number, up: number, wide: number][]; glass: [from: number, to: number]; wide: number; split?: boolean; panes?: number; low?: boolean; ribs?: number; box?: boolean; doors: number[] }
/** The fronts were drawn after photographs of the types, at https://no.wikipedia.org/wiki/Norske_tog */
const FORMS = {
  /** Stadler Flirt, type 74, 75 and 76: upright, with one tall sheet of glass, wide doors, a low floor and boxes all over the roof. */
  flirt: { front: [[0.08, 0, 0.84], [0, 0.1, 0.88], [0, 0.4, 0.9], [0.1, 0.68, 0.92], [0.3, 0.94, 0.94], [0.48, 1, 1]], glass: [2, 4], wide: 0.94, low: true, box: true, doors: [-0.22, 0.22] },
  /** Type 71 and 73, the airport train and the expresses: a long round nose with a small window high up. */
  bulb: { front: [[0.16, 0, 0.66], [0, 0.1, 0.6], [0, 0.3, 0.6], [0.14, 0.47, 0.68], [0.45, 0.68, 0.8], [0.86, 0.9, 0.9], [1.15, 0.985, 0.97], [1.4, 1, 1]], glass: [4, 5], wide: 0.86, doors: [-0.36, 0.36] },
  /** Type 78, the newer airport train: the same length, but the glass goes far down. */
  arrow: { front: [[0.2, 0, 0.7], [0, 0.08, 0.64], [0, 0.24, 0.66], [0.24, 0.42, 0.74], [0.75, 0.74, 0.86], [1.15, 0.94, 0.95], [1.45, 1, 1]], glass: [3, 5], wide: 0.8, doors: [-0.38, 0.38] },
  /** Type 72: a sloping front in a colour of its own. */
  slope: { front: [[0.1, 0, 0.84], [0, 0.12, 0.84], [0, 0.4, 0.86], [0.26, 0.72, 0.91], [0.5, 0.94, 0.95], [0.7, 1, 1]], glass: [2, 4], wide: 0.82, doors: [-0.2, 0.2] },
  /** Type 69, from 1970: flat as a door, with two windows to look out of. */
  flat: { front: [[0, 0, 0.98], [0, 0.5, 0.98], [0.05, 0.86, 0.98], [0.14, 1, 0.98]], glass: [1, 2], wide: 0.88, split: true, panes: 7, ribs: 6, doors: [-0.3, 0.3] },
  /** Type 93, the diesel: short and round, nearly all glass in front. */
  drop: { front: [[0.14, 0, 0.8], [0, 0.1, 0.8], [0.03, 0.3, 0.84], [0.2, 0.64, 0.9], [0.48, 0.92, 0.95], [0.66, 1, 1]], glass: [2, 4], wide: 0.9, low: true, doors: [-0.12] },
  /** Carriages behind an engine: window after window, and a door at each end. */
  coach: { front: [], glass: [0, 0], wide: 1, panes: 8, ribs: 9, doors: [-0.44, 0.44] },
} satisfies Record<string, Shape>
export type Form = keyof typeof FORMS
const RAIL = {
  /** Vy's Flirt trains: Oslo and all around it, Vestfold, Østfold, Gjøvik, Mjøsa, and Bergen–Voss. */
  vy: { body: '#0f6b5f', roof: '#a9b2b4', skirt: '#0b4d46', doors: '#17877a', rake: 0.6, form: 'flirt' },
  /** Class 72: silver with a green band. The Jæren line, and some local trains around Oslo. */
  silver: { body: '#d3d9db', roof: '#9aa3a7', nose: '#1f7f86', skirt: '#1f7f86', doors: '#e8833a', rake: 0.45, form: 'slope' },
  /** Class 69, the old local trains: red and grey. Lines L1 and L2 in Oslo have them still, for the new ones are years late (https://www.vy.no/vygruppen/presse-og-nyheter/2026/3479236). */
  local: { body: '#d4322e', roof: '#8b9196', nose: '#b3b8ba', band: '#b3b8ba', doors: '#e5672f', rake: 0.05, form: 'flat' },
  /** The carriages over the mountain to Bergen, behind a silver engine. */
  bergen: { body: '#1d5a49', roof: '#8d979a', skirt: '#17463a', rake: 0, form: 'coach' },
  /** SJ on the Dovre line: pale, with a blue front and a red slash. */
  dovre: { body: '#dfe3e8', roof: '#9aa3ad', nose: '#27397a', skirt: '#27397a', slash: '#e0486a', rake: 0.85, form: 'bulb' },
  /** SJ's local trains around Trondheim. */
  trondelag: { body: '#262e42', roof: '#8d95a0', nose: '#2f7fd8', doors: '#e0507a', rake: 0.6, form: 'flirt' },
  /** SJ's diesel trains to Røros and on the Meråker line. */
  roros: { body: '#22366e', roof: '#6d7684', slash: '#e0486a', rake: 0.5, form: 'drop' },
  rauma: { body: '#e3e7ea', roof: '#8f979f', nose: '#1f3468', rake: 0.5, form: 'drop' },
  /** The carriages behind the red engine on the Nordland line. */
  nordland: { body: '#d9dee2', roof: '#6d7684', skirt: '#22366e', slash: '#e0486a', rake: 0, form: 'coach' },
  /** Go-Ahead, Oslo–Kristiansand–Stavanger. */
  sorlandet: { body: '#1f3f9c', roof: '#8d97a5', skirt: '#18307a', rake: 0.85, form: 'bulb' },
  flytoget: { body: '#c3cacd', roof: '#98a2a6', doors: '#a9b3b7', rake: 0.95, form: 'bulb' },
  /** The newer airport train, type 78: darker, with an orange line all the way round (https://no.wikipedia.org/wiki/Type_78_(motorvognsett)). */
  flytoget78: { body: '#8d9499', roof: '#70777c', doors: '#7b8287', line: '#f07d2c', rake: 0.95, form: 'arrow' },
  /** The Oslo metro. */
  metro: { body: '#eef1f2', roof: '#c3cacd', nose: '#262a33', rake: 0.12 },
  /** The Oslo tram, SL18. */
  oslotram: { body: '#1f86c8', roof: '#dfe6ea', nose: '#22262f', doors: '#f2c62e', rake: 0.3 },
  /** Bybanen in Bergen. */
  bybanen: { body: '#e4e7e7', roof: '#e4552b', nose: '#e4552b', rake: 0.5 },
} satisfies Record<string, RailLivery>
export type Rail = keyof typeof RAIL
/** The journeys in voyages.ts that you can go on with these trains wherever they are. The local ones run on many lines, so a scene says it with `carries`, and only for a train that looks like the one on that journey. */
const SERVICE: Partial<Record<Rail, string[]>> = { bergen: ['bergen'], nordland: ['nordland'], dovre: ['dovre'], roros: ['roros', 'jamtland'], rauma: ['rauma'], sorlandet: ['sorland'], oslotram: ['tram-oslo'], bybanen: ['tram-bergen'] }

/** What runs on rails of its own, and stays when a train that somebody is on needs the line. */
const CITY: unknown[] = ['metro', 'oslotram', 'bybanen']

/** `arm`: this carriage takes the power from the wire. */
type Size = { len: number; h: number; w: number; y?: number; x?: number; arm?: boolean }

/** What takes the power from the wire, folded out of the roof. */
const arm = (kit: Kit, o: P, x: number, h: number, w: number, up = true) => { const k = h * (up ? 0.34 : 0.08); kit.box(o, '#3a4048', h * 0.5, h * 0.05, w * 0.5, x, h * 1.08, 0); kit.rod(o, '#3a4048', [x - h * 0.2, h * 1.12, 0], [x + h * 0.22, h * 1.12 + k * 0.5, 0], h * 0.022); kit.rod(o, '#3a4048', [x + h * 0.22, h * 1.12 + k * 0.5, 0], [x - h * 0.1, h * 1.12 + k, 0], h * 0.022); kit.box(o, '#3a4048', h * 0.07, h * 0.03, w * 0.7, x - h * 0.1, h * 1.12 + k, 0) }

/** A carriage of a real type, from FORMS. */
function typed(kit: Kit, o: P, c: RailLivery, f: Shape, { len, h, w, y = 0, arm: wire }: Size, front: boolean, rear: boolean) {
  const a = len / 2, D = Math.min(h * (f.front.at(-1)?.[0] ?? 0), len * 0.45), q = f.front.length ? D / f.front.at(-1)![0] : 0, l = rear ? a - D : a, r = front ? a - D : a, mid = (r - l) / 2, long = r + l
  const side = (color: Parameters<Kit['box']>[1], from: number, to: number, up: number, high: number, out: number) => kit.box(o, color, to - from, h * high, w * out, (from + to) / 2, h * up, 0)
  /** Cut from the side, and then narrowed towards the tip. */
  const taper = (color: string, line: [number, number, number][], wide: number, s: number) => { const g = kit.cut(o, color, line.map(([b, u]): [number, number] => [s * (a - b * q), u * h]), w * wide).geometry, p = g.attributes.position; for (let i = 0; i < p.count; i++) { let best = line[0], d = Infinity; for (const v of line) { const e = Math.abs(p.getX(i) - s * (a - v[0] * q)) + Math.abs(p.getY(i) - v[1] * h); if (e < d) { d = e; best = v } } p.setZ(i, p.getZ(i) * best[2]) } g.computeVertexNormals() }
  side(c.body, -l, r, 0, 1, 1)
  for (const s of [...(front ? [1] : []), ...(rear ? [-1] : [])]) {
    const end = f.front.at(-1)!, pane = f.front.slice(f.glass[0], f.glass[1] + 1)
    taper(c.nose ?? c.body, [...f.front, [end[0], 0, 1]], 1, s)
    taper('#151a22', [...pane.map(([b, u, k]): [number, number, number] => [b - 0.035, u + (u > 0.5 ? 0.012 : 0), k]), ...pane.map(([b, u, k]): [number, number, number] => [b + 0.1, u - 0.02, k]).reverse()], f.wide, s)
    const [tb, tu, tk] = f.front[1]
    if (f.split) { kit.box(o, c.nose ?? c.body, h * 0.06, h * 0.44, w * 0.09, s * (a + h * 0.012), h * 0.47, 0); kit.box(o, kit.glow('#ffb84a', '#ffd98a'), h * 0.04, h * 0.07, w * 0.4, s * (a - h * 0.075), h * 0.89, 0) }
    for (const v of [-1, 1]) kit.box(o, kit.glow('#fff2b8', '#fff7dd'), h * 0.05, h * 0.07, w * 0.17, s * (a - (f.split ? 0 : tb) * q + h * 0.005), h * (f.split ? 0.3 : Math.max(0.2, tu + 0.1)), v * w * tk * 0.34)
    if (c.line) kit.box(o, c.line, h * 0.03, h * 0.045, w * tk * 1.02, s * a, h * 0.17, 0)
    if (!f.split) kit.box(o, '#23272e', h * 0.14, h * 0.08, w * tk * 0.8, s * (a - h * 0.14), -h * 0.06, 0)
  }
  // From the bottom up: skirt, line, band, windows, doors.
  if (c.skirt) side(c.skirt, -l, r, 0, 0.17, 1.014)
  if (c.line) side(c.line, -l - (rear ? D * 0.25 : 0), r + (front ? D * 0.25 : 0), 0.3, 0.05, 1.014)
  const pad = h * 0.1, up = f.low ? 0.36 : 0.46, high = f.low ? 0.44 : 0.3
  if (c.band) side(c.band, -l, r, up - 0.07, high + 0.14, 1.014)
  if (f.panes) { const n = Math.max(3, Math.round(f.panes * Math.min(1, long / len + 0.1))), step = (long - pad * 2) / n; for (let i = 0; i < n; i++) side(kit.window, -l + pad + (i + 0.14) * step, -l + pad + (i + 0.86) * step, up, high, 1.03) }
  else side(kit.window, -l + pad * (rear ? 0.2 : 1), r - pad * (front ? 0.2 : 1), up, high, 1.03)
  const door = Math.min(len * (f.low ? 0.13 : 0.075), h * (f.low ? 0.62 : 0.42)), paint = c.doors ?? c.ends ?? c.body
  for (const u of f.doors) { const x = mid + u * long * (front || rear ? 0.92 : 1); side(paint, x - door / 2, x + door / 2, 0.05, 0.82, 1.045); for (const v of f.low ? [-1, 1] : [0]) side(kit.window, x + v * door * 0.24 - door * (f.low ? 0.17 : 0.26), x + v * door * 0.24 + door * (f.low ? 0.17 : 0.26), 0.42, 0.34, 1.055) }
  if (c.slash) { const u = front ? r - h * 0.5 : rear ? -l + h * 0.5 : r - h * 0.45; kit.cut(o, c.slash, [[u - h * 0.28, 0], [u - h * 0.08, 0], [u + h * 0.32, h], [u + h * 0.12, h]], w * 1.05) }
  // The roof, and the rubber between the carriages.
  side(c.roof, -l + h * 0.04, r - h * 0.04, 0.97, 0.09, 0.86)
  if (f.box) for (const u of [-0.3, 0.02, 0.32]) kit.box(o, '#7f888b', long * 0.2, h * 0.13, w * 0.6, mid + u * long, h * 1.05, 0)
  if (f.ribs) for (let i = 0; i < f.ribs; i++) if (!wire || Math.abs((i + 0.5) / f.ribs - 0.5) > 0.2) kit.box(o, '#6f767b', h * 0.07, h * 0.05, w * 0.6, mid + ((i + 0.5) / f.ribs - 0.5) * long * 0.9, h * 1.05, 0)
  if (wire) arm(kit, o, mid, f.box ? h * 1.06 : h, w)
  for (const s of [...(front ? [] : [1]), ...(rear ? [] : [-1])]) kit.box(o, '#2b2f37', h * 0.16, h * 0.8, w * 0.78, s * (a + h * 0.06), h * 0.06, 0)
  if (y > 0.015) for (const u of f.low ? [-0.42, 0.42] : [-0.33, 0.33]) kit.box(o, '#262a33', f.low ? h * 0.5 : len * 0.2, y, w * 0.72, u * len * (f.low && (front || rear) ? 0.86 : 1), -y, 0)
  if (y > 0.015 && !f.low) kit.box(o, '#4b5058', len * 0.3, y * 0.5, w * 0.6, 0, -y * 0.5, 0)
}

/** One carriage, in one of the colours above or in those of another country. `nose` 1 or -1 puts a driver's cab at that end, 2 at both. `y` is the bottom of the body. */
export function railcar(kit: Kit, g: P, name: Rail | RailLivery, { len, h, w, y = 0.05, x = 0, nose = 0, arm: wire }: Size & { nose?: -1 | 0 | 1 | 2 }) {
  tag(g, typeof name === 'string' ? name : 'train')
  if (typeof name === 'string' && name in SERVICE) carries(g, ...SERVICE[name]!)
  if (!CITY.includes(name)) g.userData.train = true
  const c: RailLivery = typeof name === 'string' ? RAIL[name] : name, a = len / 2, back = h * 0.9 * c.rake, front = nose === 1 || nose === 2, rear = nose === -1 || nose === 2
  const o = kit.group(g, x, y, 0), chin = Math.min(h * 0.12, back)
  if (c.form) { typed(kit, o, c, FORMS[c.form], { len, h, w, y, arm: wire }, front, rear); return g }
  const end = (s: number, on: boolean): [number, number][] => (on ? [[s * (a - chin), 0], [s * a, h * 0.2], [s * (a - back * 0.25), h * 0.45], [s * (a - back), h]] : [[s * a, 0], [s * a, h]])
  kit.cut(o, c.body, [...end(1, front), ...end(-1, rear).reverse()], w)
  if (c.skirt) kit.box(o, c.skirt, len - h * 0.03 - (front ? chin : 0) - (rear ? chin : 0), h * 0.2, w * 1.02, ((rear ? chin : 0) - (front ? chin : 0)) / 2, 0, 0)
  const cab = (s: number) => {
    const deep = back + h * 0.35, n = (q: number, r: number): [number, number] => [s * (a - q), r]
    if (c.nose) kit.cut(o, c.nose, [...end(s, true), n(deep, h), n(deep + h * 0.15 * c.rake, 0)], w * 1.04, s * h * 0.025, h * 0.008, 0)
    // The windscreen lies on the slope.
    const pane = kit.cut(o, '#1b2029', [n(back * 0.25 - h * 0.06, h * 0.44), n(back * 0.92 - h * 0.06, h * 0.92), n(back * 0.92 + h * 0.12, h * 0.92), n(back * 0.25 + h * 0.12, h * 0.44)], w * 0.84); pane.name = 'screen'
    for (const v of [-1, 1]) kit.box(o, kit.glow('#fff2b8', '#fff7dd'), h * 0.07, h * 0.1, w * 0.16, s * (a + h * 0.01), h * 0.2, v * w * 0.32)
  }
  if (c.slash) for (const s of nose ? [front ? 1 : -1] : [-1, 1]) { const u = s * (a - (nose ? back + h * 0.55 : h * 0.4)); kit.cut(o, c.slash, [[u - h * 0.28, 0], [u - h * 0.06, 0], [u + h * 0.34, h], [u + h * 0.12, h]], w * 1.05) }
  if (front) cab(1)
  if (rear) cab(-1)
  // One dark strip of windows, as all of them have.
  const l = -a + (rear ? back + h * 0.12 : len * 0.035), r = a - (front ? back + h * 0.12 : len * 0.035)
  kit.box(o, kit.window, r - l, h * 0.32, w * 1.065, (l + r) / 2, h * 0.48, 0)
  if (c.doors) for (const u of [-0.24, 0.24]) kit.box(o, c.doors, Math.min(len * 0.09, h * 0.5), h * 0.78, w * 1.08, u * len, h * 0.06, 0)
  if (c.ends) for (const s of [-1, 1]) kit.box(o, c.ends, len * 0.085, h * 0.9, w * 1.08, s * len * 0.425, h * 0.02, 0)
  kit.box(o, c.roof, (r - l) * 0.98, h * 0.1, w * 0.8, (l + r) / 2, h, 0)
  if (y > 0.015) for (const u of [-0.3, 0.3]) kit.box(o, '#262a33', len * 0.24, y, w * 0.7, u * len, -y, 0)
  return g
}

export type EngineLivery = {
  body: string
  /** Two lines along the side, and the vents above them. */
  line: string
  vents?: string
  roof: string
  /** The front below the window, if it is not like the rest. */
  nose?: string
  /** How far the upper half of the front leans back. */
  lean?: number
  /** It burns oil, and needs no wire. */
  diesel?: boolean
}
const ENGINES = {
  /** The Di 4 on the Nordland line, the one red engine left. */
  nordland: { body: '#c8322c', line: '#eceae4', roof: '#4a4f58', lean: 0.1, diesel: true },
  /** The El 18 in front of the Bergen train. */
  bergen: { body: '#b9c0c4', line: '#5d666d', roof: '#7d868b' },
}
/** An engine with a cab at both ends, in one of the colours above or in those of another country. */
export function engine(kit: Kit, g: P, name: keyof typeof ENGINES | EngineLivery, { len, h, w, y = 0.05, x = 0 }: Size) {
  tag(g, typeof name === 'string' ? name : 'engine')
  if (typeof name === 'string') carries(g, name)
  g.userData.train = true
  const c: EngineLivery = typeof name === 'string' ? ENGINES[name] : name, a = len / 2, o = kit.group(g, x, y, 0), k = h * (c.lean ?? 0.22)
  kit.cut(o, c.body, [[-a, 0], [a, 0], [a, h * 0.45], [a - k, h], [-a + k, h], [-a, h * 0.45]], w)
  for (const q of [0.16, 0.36]) kit.box(o, c.line, len * 1.004, h * 0.07, w * 1.02, 0, h * q, 0)
  for (const s of [-1, 1]) {
    kit.cut(o, '#1b2029', [[s * (a + 0.004), h * 0.48], [s * (a - k + 0.004), h * 0.95], [s * (a - k - 0.02), h * 0.95], [s * (a - 0.02), h * 0.48]], w * 0.82)
    if (c.nose) kit.box(o, c.nose, h * 0.1, h * 0.36, w * 1.03, s * (a - h * 0.04), h * 0.08, 0)
    kit.box(o, kit.window, h * 0.32, h * 0.26, w * 1.028, s * (a - h * 0.5), h * 0.55, 0)
    for (const v of [-1, 1]) kit.box(o, kit.glow('#fff2b8', '#fff7dd'), h * 0.06, h * 0.1, w * 0.16, s * a, h * 0.2, v * w * 0.3)
  }
  kit.box(o, c.vents ?? '#39404a', len * 0.34, h * 0.24, w * 1.024, 0, h * 0.58, 0); kit.box(o, c.roof, len * 0.72, h * 0.1, w * 0.72, 0, h, 0)
  if (c.diesel) for (const u of [-0.2, 0.04, 0.22]) kit.disk(o, '#33383f', h * 0.14, h * 0.08, u * len, h * 1.08, 0, h * 0.14, 10)
  else { arm(kit, o, -len * 0.24, h, w); arm(kit, o, len * 0.24, h, w, false) }
  if (y > 0.015) for (const u of [-0.29, 0.29]) kit.box(o, '#262a33', len * 0.28, y, w * 0.72, u * len, -y, 0)
  return g
}

/** Draws carriage `i` of `n`. Behind an engine number 0 is the engine, which always goes first. */
export type Draw = ((g: P, i: number, n: number) => void) & { hauled?: boolean }
/** Several trains that share a place in the timetable: `n` carriages for the scene to move, and every time all of them have been out of sight the next train has its turn. So a line has all the trains that really run there, and each keeps what it `carries`. The scene hides a carriage with `visible` where it leaves the map. The one that somebody can go on with comes first. With tunnels on the way, `may` says when it is really gone. */
export function turns(kit: Kit, root: P, every: (f: (t: number) => void) => void, n: number, draws: Draw[], may = () => true) {
  const cars = Array.from({ length: n }, () => kit.live(root)), was = new T.Vector3(), step = new T.Vector3(), way = new T.Vector3()
  const sets = draws.map((draw) => cars.map((g, i) => [false, true].map((tail) => { if (tail && !(draw.hauled && (!i || i === n - 1))) return; const c = kit.live(g); draw(c, tail ? n - 1 - i : i, n); return c })))
  let turn = 0, first = true, seen = false, fresh = true, known = false, tail = false, last = -1
  cars.forEach((g) => { g.userData.turns = true })
  const dress = () => { for (const g of cars) g.userData.shows = turn; sets.forEach((set, j) => set.forEach(([a, b]) => { a!.visible = j === turn && !(tail && b); if (b) b.visible = j === turn && tail })) }
  dress()
  every(() => {
    const on = cars.map((c) => c.visible), i = on.findIndex((v, k) => v && on[k + 1])
    if (first) { first = false; return } // the scene has not put anything in its place yet
    if (on.includes(true)) {
      // Which end is in front: the one that came in first, or the one it moves towards. An engine does not hop to the other end while people look.
      if (fresh && i < 0) tail = n > 1 && !on[0]
      if (i >= 0) { step.copy(cars[i].position).sub(was); was.copy(cars[i].position); const d = step.length(); if (!known && last === i && d > 1e-4 && d < 0.5) { tail = step.dot(way.copy(cars[i].position).sub(cars[i + 1].position)) < 0; known = true } }
      last = i; seen = true; fresh = false
    } else if (seen && may()) { seen = known = tail = false; fresh = true; last = -1; turn = (turn + 1) % draws.length }
    dress()
  })
  return cars
}

/** A whole train for `turns`, with its engine if it has one. `voyages` are the journeys it takes people on, next to those in SERVICE. With `size.cars` it is shorter than the others on its line. */
export function consist(kit: Kit, name: Rail, { cars = Infinity, ...size }: Size & { cars?: number }, ...voyages: string[]): Draw {
  const hauled = name in ENGINES
  return Object.assign<Draw, { hauled: boolean }>((g, i, all) => { const n = Math.min(all, cars); if (i >= n) return; if (hauled && !i) engine(kit, g, name as keyof typeof ENGINES, size); else railcar(kit, g, name, { arm: !hauled && i === 1, ...size, nose: hauled || (i && i < n - 1) ? 0 : i ? -1 : 1 }); if (voyages.length) carries(g, ...voyages) }, { hauled })
}

export type BusLivery = { body: string; front?: string; rear?: string; roof?: string; skirt?: string; slash?: string; mark?: string }
const BUS = {
  /** Ruter in the city of Oslo, and Ruter in Akershus around it. */
  oslo: { body: '#d8232f' },
  akershus: { body: '#8cc63e' },
  brakar: { body: '#f2b61f', skirt: '#2a2d33' },
  innlandet: { body: '#f3f5f3', slash: '#4fa04a' },
  agder: { body: '#f3f5f3', slash: '#3f9a4a', skirt: '#3f9a4a' },
  kolumbus: { body: '#e3e7e8', front: '#35c977', roof: '#35c977' },
  skyss: { body: '#e8eaea', front: '#e8622c', roof: '#e8622c' },
  fram: { body: '#f3f5f6', rear: '#2468ae' },
  atb: { body: '#b4cc33', rear: '#36424f', roof: '#36424f' },
  nordland: { body: '#a9bb2f', roof: '#2a2d33' },
  svipper: { body: '#f4f5f4', mark: '#ee5a34' },
  snelandia: { body: '#f6c718', mark: '#22252b' },
} satisfies Record<string, BusLivery>
export type Bus = keyof typeof BUS

/** A bus in the colours of the county. `y` is the bottom of the body; the wheels stand on 0. A long bus is two halves: `joint` -1 is the front one, 1 the one behind. */
export function bus(kit: Kit, g: P, name: Bus | BusLivery, { len, h, w, y = 0.05, x = 0, joint = 0 }: Size & { joint?: -1 | 0 | 1 }) {
  tag(g, typeof name === 'string' ? name : 'bus')
  const c: BusLivery = typeof name === 'string' ? BUS[name] : name, a = len / 2, o = kit.group(g, x, y, 0), r = Math.min(h * 0.24, y + h * 0.16)
  kit.box(o, c.body, len, h, w)
  if (c.skirt) kit.box(o, c.skirt, len * 1.004, h * 0.14, w * 1.012, 0, 0, 0)
  if (c.slash) for (const u of [-0.32, -0.22]) kit.cut(o, c.slash, [[u * len, 0], [u * len + len * 0.05, 0], [u * len + len * 0.05 + h * 0.6, h], [u * len + h * 0.6, h]], w * 1.014)
  if (c.rear && joint !== -1) kit.cut(o, c.rear, [[-a * 1.005, 0], [-a * 0.3, 0], [-a * 0.55, h], [-a * 1.005, h]], w * 1.014)
  if (c.front && joint !== 1) kit.cut(o, c.front, [[a * 1.005, 0], [a * 0.62, 0], [a * 0.42, h], [a * 1.005, h]], w * 1.014)
  kit.box(o, kit.window, len * 0.93, h * 0.36, w * 1.03, len * 0.02, h * 0.48, 0)
  if (c.mark) kit.box(o, c.mark, len * 0.24, h * 0.16, w * 1.034, -len * 0.12, h * 0.22, 0)
  if (joint !== 1) kit.box(o, '#1b2029', len * 0.02, h * 0.5, w * 0.88, a, h * 0.36, 0)
  if (joint !== 1) for (const v of [-1, 1]) kit.box(o, kit.glow('#fff2b8', '#fff7dd'), len * 0.015, h * 0.12, w * 0.18, a * 1.003, h * 0.14, v * w * 0.34)
  kit.box(o, c.roof ?? c.body, len * 0.96, h * 0.07, w * 0.9, 0, h, 0)
  for (const u of [-0.29, 0.31]) for (const s of [-1, 1]) kit.disk(o, '#22202b', r, w * 0.1, u * len, r - y, s * w * 0.48 - w * 0.05, r, 12).rotation.x = Math.PI / 2
  return g
}

const FERRIES = {
  /** Moss–Horten: nearly black below, white above. */
  basto: { hull: '#1c2c48', trim: '#1c2c48' },
  fjord1: { hull: '#26333f', trim: '#2f7fb8' },
  norled: { hull: '#23272e', trim: '#d5dade' },
  torghatten: { hull: '#1f3358', trim: '#1f3358' },
}
/** A car ferry: the same at both ends, so it never has to turn. The bridge sits in the middle, over the cars. */
export function carFerry(kit: Kit, g: P, name: keyof typeof FERRIES, len: number, y = 0) {
  tag(g, name)
  const c = FERRIES[name], o = kit.group(g, 0, y, 0), white = '#f7f8f7'; o.scale.setScalar(len / 2)
  const hull = (k: number): [number, number][] => [[-1 * k, 0], [-0.8 * k, -0.27 * k], [0.8 * k, -0.27 * k], [1 * k, 0], [0.8 * k, 0.27 * k], [-0.8 * k, 0.27 * k]]
  kit.area(o, c.hull, hull(1), { y: -0.08, h: 0.17, soft: false }); kit.area(o, '#6d747b', hull(0.97), { y: 0.085, h: 0.015, soft: false })
  for (const s of [-1, 1]) { kit.box(o, white, 1.36, 0.19, 0.045, 0, 0.09, s * 0.235); kit.box(o, '#39424c', 1.0, 0.06, 0.05, 0, 0.16, s * 0.236) }
  for (const s of [-1, 1]) kit.cut(o, white, [[s * 0.8, 0.1], [s * 0.96, 0.1], [s * 0.9, 0.26], [s * 0.86, 0.26]], 0.2)
  kit.box(o, white, 1.22, 0.13, 0.51, 0, 0.28, 0); kit.box(o, kit.window, 1.12, 0.06, 0.52, 0, 0.32, 0); kit.box(o, c.trim, 1.24, 0.022, 0.525, 0, 0.28, 0)
  kit.box(o, white, 0.34, 0.13, 0.4, 0, 0.41, 0); kit.box(o, kit.window, 0.35, 0.06, 0.41, 0, 0.455, 0); kit.box(o, c.trim, 0.36, 0.02, 0.42, 0, 0.54, 0)
  for (const s of [-1, 1]) kit.box(o, c.trim, 0.09, 0.14, 0.09, s * 0.36, 0.41, s * 0.14)
  kit.rod(o, '#dfe6ea', [0, 0.55, 0], [0, 0.78, 0], 0.012)
  return g
}

/** A white passenger boat with one dark band of windows, as in the Oslofjord. The bow points along +x. */
export function fjordBoat(kit: Kit, g: P, len: number, { trim = '#dfe5e8', y = 0 } = {}) {
  tag(g, 'fjordboat')
  const o = kit.group(g, 0, y, 0), hull: [number, number][] = [[-1, -0.3], [0.45, -0.3], [1, 0], [0.45, 0.3], [-1, 0.3]]; o.scale.setScalar(len / 2)
  kit.area(o, '#f5f7f6', hull, { y: -0.08, h: 0.28, soft: false }); kit.area(o, trim, hull.map(([a, b]) => [a * 1.012, b * 1.02]), { y: 0.03, h: 0.05, soft: false })
  kit.box(o, '#f5f7f6', 1.36, 0.25, 0.5, -0.2, 0.2, 0); kit.box(o, '#1f252e', 1.3, 0.13, 0.515, -0.18, 0.27, 0); kit.box(o, kit.window, 1.2, 0.07, 0.525, -0.18, 0.3, 0)
  kit.box(o, '#f5f7f6', 0.4, 0.16, 0.36, 0.16, 0.45, 0); kit.box(o, '#1f252e', 0.41, 0.08, 0.37, 0.17, 0.5, 0); kit.rod(o, '#dfe6ea', [0, 0.6, 0], [0, 0.82, 0], 0.012)
  return g
}

/** Color Line: a navy hull under a white ship. To Kiel from Oslo, and to Denmark from Kristiansand and Larvik. */
export function colorLine(kit: Kit, g: P, len: number, { decks = 4, y = 0 } = {}) {
  tag(g, 'colorline')
  const o = kit.group(g, 0, y, 0), navy = '#17294f', hull = (k: number): [number, number][] => [[-1 * k, -0.18], [0.6 * k, -0.18], [1 * k, 0], [0.6 * k, 0.18], [-1 * k, 0.18]]; o.scale.setScalar(len / 2)
  kit.area(o, navy, hull(1), { y: -0.04, h: 0.22, soft: false }); kit.area(o, '#ffffff', hull(0.985), { y: 0.18, h: 0.03, soft: false })
  for (const s of [-1, 1]) kit.box(o, '#ffffff', 0.62, 0.05, 0.01, -0.1, 0.08, s * 0.181)
  for (let i = 0; i < decks; i++) { const w = 1.5 - i * 0.11; kit.box(o, '#ffffff', w, 0.1, 0.35 - i * 0.02, -0.2 - i * 0.03, 0.21 + i * 0.1, 0); kit.box(o, kit.window, w * 0.95, 0.04, 0.36 - i * 0.02, -0.2 - i * 0.03, 0.24 + i * 0.1, 0) }
  const top = 0.21 + decks * 0.1; kit.box(o, navy, 0.2, 0.15, 0.17, -0.55, top, 0); kit.box(o, '#d2322c', 0.205, 0.03, 0.175, -0.55, top + 0.08, 0); kit.rod(o, '#dfe6ea', [0.25, top, 0], [0.25, top + 0.14, 0], 0.01)
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) kit.box(o, '#ff8a2f', 0.11, 0.04, 0.03, -0.55 + i * 0.2, 0.225, s * 0.185)
  return g
}
/** A ship of the coastal route, half a unit long: black below, white above, with a red band between them. The bow is low and open, for the cargo. */
export function coastalShip(kit: Kit, g: P) {
  tag(g, 'coastal ship')
  carries(g, 'coast')
  const o = kit.group(g), white = '#fbf8f0', black = '#22242e', red = '#c8372d', hull = (k: number, w: number): [number, number][] => [[-k, -0.15 * w], [-0.86 * k, -0.19 * w], [0.5 * k, -0.19 * w], [0.8 * k, -0.11 * w], [k, 0], [0.8 * k, 0.11 * w], [0.5 * k, 0.19 * w], [-0.86 * k, 0.19 * w], [-k, 0.15 * w]]
  o.scale.setScalar(0.26)
  kit.area(o, black, hull(0.97, 0.94), { y: -0.05, h: 0.13, soft: false }); kit.area(o, black, hull(1, 1), { y: 0.08, h: 0.09, soft: false }); kit.area(o, red, hull(1.004, 1.01), { y: 0.165, h: 0.03, soft: false }); kit.area(o, '#8f4a3a', hull(0.97, 0.9), { y: 0.19, h: 0.015, soft: false })
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) kit.box(o, kit.window, 0.05, 0.022, 0.01, -0.78 + i * 0.15, 0.115, s * 0.189)
  for (const [i, [from, to, w]] of ([[-0.92, 0.5, 0.36], [-0.88, 0.45, 0.355], [-0.8, 0.38, 0.31], [-0.55, 0.3, 0.26]] as const).entries()) {
    const y = 0.2 + i * 0.095, long = to - from, mid = (from + to) / 2
    kit.box(o, white, long, 0.085, w, mid, y, 0); kit.box(o, '#d9dcd8', long + 0.03, 0.012, w + 0.025, mid, y + 0.083, 0)
    for (const s of [-1, 1]) for (let k = 0; k < Math.floor(long / 0.085); k++) kit.box(o, kit.window, 0.05, 0.036, 0.008, from + 0.06 + k * 0.085, y + 0.028, s * w * 0.5)
    kit.box(o, kit.window, 0.008, 0.036, w * 0.8, to, y + 0.028, 0)
  }
  kit.box(o, white, 0.16, 0.08, 0.4, 0.2, 0.58, 0); kit.box(o, '#27384a', 0.165, 0.034, 0.405, 0.205, 0.61, 0) // the bridge, with wings over the side
  kit.box(o, red, 0.2, 0.17, 0.13, -0.36, 0.58, 0); kit.box(o, black, 0.21, 0.045, 0.14, -0.36, 0.74, 0); kit.box(o, white, 0.205, 0.035, 0.135, -0.36, 0.67, 0)
  kit.rod(o, white, [0.12, 0.66, 0], [0.1, 0.9, 0], 0.012); kit.rod(o, white, [0.105, 0.8, -0.07], [0.105, 0.8, 0.07], 0.008)
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { kit.ball(o, '#ff8a2f', 0.055, -0.62 + i * 0.19, 0.435, s * 0.19, 0.03, 0.03); kit.box(o, white, 0.1, 0.012, 0.045, -0.62 + i * 0.19, 0.4, s * 0.185) }
  kit.rod(o, '#e0b03c', [0.62, 0.2, 0], [0.6, 0.42, 0], 0.016); kit.rod(o, '#e0b03c', [0.6, 0.42, 0], [0.82, 0.36, 0], 0.012) // her crane
  for (const [i, c] of ['#d8573c', '#2f6f9f', '#e9b23b', '#3f7a4d'].entries()) { kit.box(o, c, 0.018, 0.05, 0.022, -0.86 + i * 0.05, 0.38, (i % 2 ? 1 : -1) * 0.08); kit.ball(o, '#f0c09a', 0.012, -0.86 + i * 0.05, 0.44, (i % 2 ? 1 : -1) * 0.08) }
  const flag = kit.flag(o, -0.97, 0.2, 0, { h: 0.34 }); flag.rotation.y = Math.PI
  kit.halo(o, '#ffcf80', 1.9, -0.1, 0.4, 0, { strength: 0.5 })
  return g
}
/** A quay for a big ship, `long` along x and `wide` deep: stone or timber, with bollards along the side of the ship, which is +z. Its top is at `top`. */
export function quay(kit: Kit, root: P, x: number, z: number, turn: number, long: number, wide: number, top: number, color = '#b3ada1') {
  const g = kit.group(root, x, 0, z), side = wide / 2, n = Math.max(2, Math.round(long / 0.7)); g.rotation.y = turn
  kit.box(g, color, long, top + 0.15, wide, 0, -0.15, 0); kit.box(g, '#6d675e', long + 0.02, 0.05, 0.03, 0, top - 0.09, side)
  for (let i = 0; i < n; i++) kit.disk(g, '#3a3b42', 0.045, 0.09, ((i + 0.5) / n - 0.5) * long, top, side - 0.09, 0.035, 8)
  return g
}
/** A small station beside the rails, for whoever wants to go on with journey `id` while the train is somewhere else. The platform is at +z, a third of a unit from the middle of the track, and `turn` takes it there. The name always faces south. */
export function station(kit: Kit, root: P, id: string | string[], name: string, [x, y, z]: [number, number, number], turn: number, size = 1) {
  const g = carries(kit.group(root, x, y, z), ...[id].flat()); g.rotation.y = turn; g.scale.setScalar(size)
  kit.box(g, '#a39d90', 0.62, 0.22, 0.34, 0, -0.2, 0.01); kit.box(g, '#c9c2b6', 0.8, 0.05, 0.13, 0, 0, 0.14)
  kit.house(g, '#e6c36a', 0, -0.04, { w: 0.22, d: 0.5, h: 0.24, y: 0.02, turn: Math.PI / 2, roof: '#6a5550', door: false, chimney: false })
  const board = kit.group(g, 0, 0.5, 0); board.rotation.y = -turn; kit.rod(board, '#5d626b', [0, -0.16, 0], [0, 0.1, 0], 0.014); kit.sign(board, name, 0.13, 0, 0.1, 0.02, { bg: '#1f3c66', ink: '#ffffff', font: '700 84px Helvetica, Arial, sans-serif' })
  return g
}
/** The same with a bit of track and a train that waits there, for a map without a railway. The track is `long`, and the ground under it has to be level. */
export function halt(kit: Kit, root: P, id: string | string[], name: string, at: [number, number, number], turn: number, livery: Rail, { size = 1, long = 2.2, cars = 2 } = {}) {
  const g = station(kit, root, id, name, at, turn, size), z = 0.33, ties = Math.round(long / 0.14)
  kit.box(g, '#8f8578', long, 0.03, 0.22, 0, 0, z); for (let i = 0; i < ties; i++) kit.box(g, '#5d4a3c', 0.045, 0.012, 0.19, (i + 0.5) * (long / ties) - long / 2, 0.03, z); for (const s of [-1, 1]) kit.box(g, '#c9ccd2', long, 0.018, 0.014, 0, 0.04, z + s * 0.055)
  for (const e of [-1, 1]) { kit.box(g, '#c8372d', 0.03, 0.05, 0.2, e * (long / 2 - 0.03), 0.09, z); for (const s of [-1, 1]) kit.rod(g, '#5d626b', [e * (long / 2 - 0.03), 0, z + s * 0.06], [e * (long / 2 - 0.03), 0.1, z + s * 0.06], 0.01) }
  for (let i = 0; i < cars; i++) railcar(kit, kit.live(g, (i - (cars - 1) / 2) * 0.6, 0.02, z), livery, { len: 0.58, h: 0.18, w: 0.15, y: 0.03, nose: i ? (i === cars - 1 ? 1 : 0) : -1 })
  return g
}
/** A carriage of the trains that can be boarded, small enough for the map of the country: a silver or red engine, and what it pulls. */
const small = (name: 'bergen' | 'nordland') => (kit: Kit, g: P, i: number) => { const size = { len: 0.28, h: 0.13, w: 0.12, y: 0.03 }; i ? railcar(kit, g, name, size) : engine(kit, g, name, size) }
export const bergenTrain = small('bergen'), nordlandTrain = small('nordland')
/** The same for a train without an engine, `n` carriages long, with a cab at both ends. */
export const multiple = (name: Rail | RailLivery, n: number) => (kit: Kit, g: P, i: number) => void railcar(kit, g, name, { len: 0.28, h: 0.13, w: 0.12, y: 0.03, nose: i ? (i === n - 1 ? -1 : 0) : 1 })
/** A tram on the map of its own town, as large as the ones that go there every day. */
export const tram = (name: Rail | RailLivery, n: number, size: Size) => (kit: Kit, g: P, i: number) => void railcar(kit, g, name, { ...size, nose: i ? (i === n - 1 ? -1 : 0) : n > 1 ? 1 : 2 })
export const osloTram = tram('oslotram', 2, { len: 0.62, h: 0.24, w: 0.19, y: 0.03 })
export const bybanen = tram('bybanen', 3, { len: 0.48, h: 0.21, w: 0.19, y: 0.04 })
export const dovreTrain = multiple('dovre', 4), rorosTrain = multiple('roros', 3), raumaTrain = multiple('rauma', 2), sorlandTrain = multiple('sorlandet', 4)

/** A big ferry for a night at sea, about half a unit long: `hull` below, white above, and a funnel. The bow points along +x. */
export function seaFerry(kit: Kit, g: P, { hull, band = hull, funnel }: { hull: string; band?: string; funnel: string }) {
  const o = kit.group(g), white = '#f8f8f6', shape = (k: number): [number, number][] => [[-1, -0.17 * k], [0.55, -0.17 * k], [k, 0], [0.55, 0.17 * k], [-1, 0.17 * k]]
  o.scale.setScalar(0.28)
  kit.area(o, '#2a2f38', shape(0.98), { y: -0.05, h: 0.09, soft: false }); kit.area(o, hull, shape(1), { y: 0.04, h: 0.16, soft: false }); kit.area(o, band, shape(1.006), { y: 0.17, h: 0.03, soft: false })
  for (const [w, x, y] of [[1.5, -0.2, 0.2], [1.42, -0.2, 0.29], [1.2, -0.2, 0.38]]) { kit.box(o, white, w, 0.09, 0.31, x, y, 0); kit.box(o, kit.window, w * 0.95, 0.036, 0.316, x, y + 0.03, 0) }
  kit.box(o, white, 0.26, 0.08, 0.36, 0.3, 0.38, 0); kit.box(o, '#2b3340', 0.02, 0.04, 0.35, 0.43, 0.405, 0)
  kit.cut(o, funnel, [[-0.66, 0.47], [-0.4, 0.47], [-0.46, 0.66], [-0.64, 0.66]], 0.15); kit.rod(o, '#dfe6ea', [0.28, 0.46, 0], [0.26, 0.66, 0], 0.01)
  kit.halo(o, '#ffcf80', 1.9, -0.1, 0.4, 0, { strength: 0.5 })
  return g
}
/** Fjord Line, Stavanger to Bergen on the way from Denmark: a red ship with a white top (photo at https://fjordline.com/en/p/our-ferry-routes/bergen-stavanger-domestic). */
export const fjordLine = (kit: Kit, g: P) => { tag(g, 'fjord line'); return void seaFerry(kit, carries(g, 'fjord'), { hull: '#a8163a', funnel: '#c22035' }) }
