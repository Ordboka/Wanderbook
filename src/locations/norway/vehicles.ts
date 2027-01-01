// The real colours and rough shapes of what runs and sails in Norway today, one place for the whole country.
// Every function draws into a group you already have and points along +x, so the scene keeps its own size, track and motion.
// Old vehicles in the stories (steam trains, trams of 1894, wartime ferries) do not belong here: they are drawn where they are told.
import * as T from 'three'
import { carries } from '@/core/voyage'
import type { Kit } from '@/engine/kit'
import { word, words } from './letters'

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
  /** The edge around the windscreen, the upper half of the side, and the lower part of it. */
  ring?: string
  upper?: string
  lower?: string
  /** What is written on the sides, and on the front. Only what the real one has: many have no more than a small sign. */
  text?: Words | Words[]
  name?: Words | Words[]
  /** The colour of the letters on the bright sign above the driver, for those that have one. What it says is `to`. */
  sign?: string
  art?: Art
  /** The side of the cab between the belt and the roof, a band along the bottom that goes round the front as well, and the bars on the doors. */
  cheek?: string
  chin?: string
  /** How high the band at the front is. */
  rise?: number
  bars?: string
  /** What is special about this front, next to the ones of the same form. */
  face?: Partial<Face>
}
/** `ink` is the colour of the letters. `up` and `high` are parts of the height, `at` is how far along or across, from -1 to 1, and `on` is the colour behind them, where the body has another one just there. A word that begins with '@' is a drawn sign, from letters.ts. */
export type Words = { say: string; ink: string; up?: number; high?: number; at?: number; on?: string; font?: string }
/** Where it goes: the same for both ends, or one for each, for a train that comes back with the other end in front. */
export type To = string | [ahead: string, back: string]
/** Shapes painted on the side: how far along, from -1 behind to 1 in front, and how far up. */
export type Art = [color: string, shape: [along: number, up: number][]][]
/** Part of an oval, cut off where the side ends. */
export const oval = (x: number, y: number, a: number, b: number): [number, number][] => Array.from({ length: 20 }, (_, i) => [Math.max(-1, Math.min(1, x + Math.cos((i / 20) * Math.PI * 2) * a)), Math.max(0.02, Math.min(0.97, y + Math.sin((i / 20) * Math.PI * 2) * b))])
export const AMBER = '#ffab2e'
const DARK = '#151a22'
/** A pane of glass on a front: from how low to how high, how wide, how much its lower corners are lifted (a smile) and its upper ones pulled down, and how much narrower it is at the bottom. */
type Pane = [low: number, high: number, wide: number, lift?: number, drop?: number, hip?: number]
/** A lamp: how far out, how high, half its width and half its height, and how much it slants up towards the side. Round ones sit in a dark ring. */
type Eye = [across: number, up: number, wide: number, high: number, slant?: number, round?: boolean]
/** A front from the rails up to the roof: how far behind the tip, how high and how wide, for a train that is 1 high and 1 wide. `round` is how far its sides are behind its middle. */
export type Face = { front: [back: number, up: number, wide: number][]; round: number; glass?: Pane; /** A dark field around or under the glass, and a dark line below it all. */ mask?: Pane; lip?: number; eyes?: Eye[]; /** What is below: a coupling between two buffers, or the grille of a bus. */ mouth?: 'coupling' | 'grille'; /** What divides the windscreen. */ posts?: number[]; /** How high the sign is. */ sign?: number; /** A bright edge around the glass. */ halo?: boolean }
type Shape = Face & { /** A box with lamps above the windscreen. */ lamps?: boolean; /** A door in the middle of the front, in a thick ring of rubber. */ gate?: boolean; /** Two floors. */ decks?: boolean; panes?: number; low?: boolean; ribs?: number; box?: boolean; doors: number[] }
/** The fronts were drawn after photographs of the types, at https://no.wikipedia.org/wiki/Norske_tog */
const FORMS = {
  /** Stadler Flirt, type 74, 75 and 76: upright, with one tall sheet of glass, wide doors, a low floor and boxes all over the roof. */
  flirt: { front: [[0.08, 0, 0.84], [0, 0.1, 0.88], [0, 0.4, 0.9], [0.1, 0.68, 0.92], [0.3, 0.94, 0.94], [0.48, 1, 1]], round: 0.13, glass: [0.41, 0.93, 0.8, 0.03, 0.07, 0.04], eyes: [[0.68, 0.3, 0.13, 0.035, 0.12]], mouth: 'coupling', sign: 0.85, low: true, box: true, doors: [-0.22, 0.22] },
  /** Type 71 and 73, the airport train and the expresses: a long round nose with a small window high up. */
  bulb: { front: [[0.16, 0, 0.66], [0, 0.1, 0.6], [0, 0.3, 0.6], [0.14, 0.47, 0.68], [0.45, 0.68, 0.8], [0.86, 0.9, 0.9], [1.15, 0.985, 0.97], [1.4, 1, 1]], round: 0.3, glass: [0.68, 0.9, 0.72, 0.02, 0.05, 0.22], eyes: [[0.56, 0.4, 0.1, 0.035], [0.24, 0.4, 0.045, 0.035]], lip: 0.13, sign: 0.86, doors: [-0.36, 0.36] },
  /** Type 78, the newer airport train: the same length, but the glass goes far down. */
  arrow: { front: [[0.2, 0, 0.7], [0, 0.08, 0.64], [0, 0.24, 0.66], [0.24, 0.42, 0.74], [0.75, 0.74, 0.86], [1.15, 0.94, 0.95], [1.45, 1, 1]], round: 0.3, glass: [0.5, 0.95, 0.74, 0.1, 0.06, 0.12], eyes: [[0.66, 0.42, 0.13, 0.05, 0.25]], lip: 0.1, sign: 0.86, doors: [-0.38, 0.38] },
  /** Type 72: a sloping front in a colour of its own. */
  slope: { front: [[0.1, 0, 0.84], [0, 0.12, 0.84], [0, 0.4, 0.86], [0.26, 0.72, 0.91], [0.5, 0.94, 0.95], [0.7, 1, 1]], round: 0.16, glass: [0.42, 0.93, 0.82, 0.02, 0.05, 0.06], eyes: [[0.64, 0.26, 0.12, 0.04, 0.1]], mouth: 'coupling', sign: 0.85, doors: [-0.2, 0.2] },
  /** Type 69, from 1970: flat as a door, with two windows to look out of. */
  flat: { front: [[0, 0, 0.98], [0, 0.5, 0.98], [0.05, 0.86, 0.98], [0.14, 1, 0.98]], round: 0.03, glass: [0.5, 0.84, 0.88], eyes: [[0.66, 0.3, 0.07, 0.07, 0, true]], posts: [0], lamps: true, panes: 7, ribs: 6, doors: [-0.3, 0.3] },
  /** Type 93, the diesel: short and round, nearly all glass in front. */
  drop: { front: [[0.14, 0, 0.8], [0, 0.1, 0.8], [0.03, 0.3, 0.84], [0.2, 0.64, 0.9], [0.48, 0.92, 0.95], [0.66, 1, 1]], round: 0.26, glass: [0.27, 0.92, 0.92, 0.17, 0.08, 0.06], eyes: [[0.56, 0.41, 0.07, 0.025, 0.3]], mouth: 'coupling', lip: 0.1, low: true, doors: [-0.12] },
  /** Carriages behind an engine: window after window, and a door at each end. */
  coach: { front: [], round: 0, panes: 8, ribs: 9, doors: [-0.44, 0.44] },
  // The Swedish ones, after the lead photographs of the articles on each type at https://sv.wikipedia.org/wiki/Lista_%C3%B6ver_motorvagnar_i_Sverige
  /** X 2000: a wedge, with a low nose and a small window halfway up. */
  wedge: { front: [[0.12, 0, 0.84], [0, 0.1, 0.76], [0.03, 0.26, 0.76], [0.42, 0.5, 0.82], [0.95, 0.84, 0.9], [1.25, 0.97, 0.97], [1.45, 1, 1]], round: 0.34, glass: [0.54, 0.84, 0.8, 0.02, 0.05, 0.1], eyes: [[0.6, 0.35, 0.13, 0.045, 0.1], [0.42, 0.47, 0.08, 0.022]], posts: [0], lip: 0.1, panes: 8, doors: [-0.43, 0.43] },
  /** Bombardier Regina, X50 to X55: wide and upright, with one dark strip of windows. */
  regina: { front: [[0.1, 0, 0.84], [0, 0.12, 0.84], [0.02, 0.42, 0.86], [0.24, 0.74, 0.91], [0.42, 0.94, 0.95], [0.56, 1, 1]], round: 0.16, glass: [0.44, 0.92, 0.78, 0.02, 0.06, 0.1], eyes: [[0.76, 0.36, 0.05, 0.07, 0.4]], mouth: 'coupling', doors: [-0.38, 0.38] },
  /** Alstom Coradia, X60 to X62, and the new X80: a tall oval of glass that leans far back, with a coloured edge around it. */
  coradia: { front: [[0.12, 0, 0.78], [0, 0.12, 0.74], [0.05, 0.34, 0.78], [0.32, 0.66, 0.85], [0.66, 0.92, 0.93], [0.88, 1, 1]], round: 0.24, glass: [0.36, 0.92, 0.76, 0.12, 0.13, 0.22], eyes: [[0.74, 0.28, 0.07, 0.075, 0.9]], mouth: 'coupling', sign: 0.82, panes: 6, doors: [-0.2, 0.2] },
  /** X31, the train over the Øresund: the whole front is a ring of black rubber with a door in it, so that two trains become one. */
  gate: { front: [[0.03, 0, 0.94], [0, 0.1, 1], [0, 0.9, 1], [0.06, 1, 0.96]], round: 0.02, eyes: [[0.34, 0.3, 0.035, 0.035, 0, true]], gate: true, doors: [-0.1, 0.28] },
  /** Stadler Dosto, ER1: two floors, and a front like the Flirt's. */
  dosto: { front: [[0.08, 0, 0.84], [0, 0.1, 0.88], [0.02, 0.36, 0.9], [0.16, 0.66, 0.92], [0.34, 0.92, 0.94], [0.5, 1, 1]], round: 0.15, glass: [0.38, 0.92, 0.84, 0.04, 0.07, 0.04], eyes: [[0.66, 0.29, 0.13, 0.035, 0.15]], mouth: 'coupling', sign: 0.83, decks: true, low: true, doors: [-0.24, 0.24] },
  /** X11, the local trains of the eighties: the front leans back above the middle, three windows, and lamps in a box on the roof. */
  eighties: { front: [[0, 0, 0.98], [0, 0.44, 0.98], [0.16, 0.84, 0.98], [0.26, 1, 0.98]], round: 0.05, glass: [0.46, 0.83, 0.92], eyes: [[0.7, 0.2, 0.06, 0.06, 0, true]], mouth: 'coupling', posts: [-0.17, 0.17], lamps: true, panes: 6, ribs: 5, doors: [-0.24, 0.24] },
  // In the streets, and under them.
  /** CAF Urbos, in Oslo and Stockholm: short pieces, glass nearly from the floor to the roof. */
  urbos: { front: [[0.1, 0, 0.78], [0, 0.1, 0.82], [0, 0.34, 0.85], [0.16, 0.72, 0.9], [0.28, 0.95, 0.94], [0.36, 1, 1]], round: 0.26, glass: [0.36, 0.95, 0.92, 0.1, 0.05, 0.02], mask: [0.18, 0.5, 0.86, 0.06, 0], eyes: [[0.6, 0.29, 0.05, 0.03, 0.1]], lip: 0.05, sign: 0.86, low: true, doors: [0] },
  /** The tram in Oslo, SL18: round as a ball in front, black glass from one side window to the other that turns up at the corners like a smile, two round eyes far out, and the number in the middle between them (photo at https://commons.wikimedia.org/wiki/File:Grefsen_SL18.jpg). */
  smile: { front: [[0.06, 0, 0.84], [0, 0.1, 0.88], [0, 0.34, 0.9], [0.1, 0.7, 0.93], [0.2, 0.93, 0.96], [0.32, 1, 1]], round: 0.36, glass: [0.34, 0.93, 1, 0.07, 0.02, 0], eyes: [[0.72, 0.235, 0.055, 0.055, 0, true]], lip: 0.13, low: true, sign: 0.86, doors: [-0.27, 0.27] },
  /** Alstom Flexity, the newest in Göteborg: the lamps lie in a black band under the glass. */
  flexity: { front: [[0.08, 0, 0.84], [0, 0.1, 0.87], [0, 0.36, 0.9], [0.14, 0.7, 0.93], [0.24, 0.93, 0.96], [0.34, 1, 1]], round: 0.28, glass: [0.44, 0.9, 0.94, 0.05, 0.03, 0.02], mask: [0.3, 0.47, 0.86, 0.1, 0], eyes: [[0.62, 0.38, 0.1, 0.03, 0.35]], lip: 0.05, low: true, sign: 0.84, doors: [-0.27, 0.27] },
  /** Stadler Variobahn, in Bergen: the glass sweeps back from the knees to the roof. */
  vario: { front: [[0.1, 0, 0.82], [0, 0.1, 0.84], [0, 0.27, 0.86], [0.3, 0.68, 0.91], [0.55, 0.96, 0.96], [0.62, 1, 1]], round: 0.2, glass: [0.36, 0.95, 0.93, 0.03, 0.05, 0.02], mask: [0.2, 0.31, 0.9], eyes: [[0.56, 0.255, 0.05, 0.025], [0.36, 0.255, 0.03, 0.025]], lip: 0.05, sign: 0.84, low: true, doors: [0.02] },
  /** The metro: a straight front with a large dark window, and doors in three places. */
  metro: { front: [[0.03, 0, 0.92], [0, 0.1, 0.95], [0, 0.4, 0.96], [0.1, 0.93, 0.97], [0.17, 1, 1]], round: 0.06, glass: [0.26, 0.93, 0.84, 0.03, 0.03, 0.12], eyes: [[0.72, 0.22, 0.09, 0.03, -0.7]], posts: [-0.16, 0.16], sign: 0.85, low: true, doors: [-0.31, 0, 0.31] },
} satisfies Record<string, Shape>
export type Form = keyof typeof FORMS
const RAIL = {
  /** Vy's Flirt trains: Oslo and all around it, Vestfold, Østfold, Gjøvik, Mjøsa, and Bergen–Voss. */
  vy: { body: '#0f6b5f', roof: '#a9b2b4', skirt: '#0b4d46', doors: '#17877a', rake: 0.6, form: 'flirt', text: { say: 'Vy', ink: '#ffffff' }, sign: AMBER },
  /** Class 72: silver with a green band. The Jæren line, and some local trains around Oslo. */
  silver: { body: '#d3d9db', roof: '#9aa3a7', nose: '#1f7f86', skirt: '#1f7f86', doors: '#e8833a', rake: 0.45, form: 'slope', sign: AMBER },
  /** Class 69, the old local trains: red and grey. Lines L1 and L2 in Oslo have them still, for the new ones are years late (https://www.vy.no/vygruppen/presse-og-nyheter/2026/3479236). */
  local: { body: '#d4322e', roof: '#8b9196', nose: '#b3b8ba', band: '#b3b8ba', doors: '#e5672f', rake: 0.05, form: 'flat', sign: AMBER },
  /** The carriages over the mountain to Bergen, behind a silver engine. */
  bergen: { body: '#1d5a49', roof: '#8d979a', skirt: '#17463a', rake: 0, form: 'coach', text: { say: 'Vy', ink: '#ffffff' } },
  /** SJ on the Dovre line: pale, with a blue front and a red slash. */
  dovre: { body: '#dfe3e8', roof: '#9aa3ad', nose: '#27397a', skirt: '#27397a', slash: '#e0486a', rake: 0.85, form: 'bulb', text: { say: '@sj', ink: '#27397a', high: 0.26 }, name: { say: '@sj', ink: '#ffffff', high: 0.17, up: 0.26 } },
  /** SJ's local trains around Trondheim. */
  trondelag: { body: '#262e42', roof: '#8d95a0', nose: '#2f7fd8', doors: '#e0507a', rake: 0.6, form: 'flirt', text: { say: '@sj', ink: '#ffffff', high: 0.24 }, name: { say: '@sj', ink: '#ffffff', high: 0.16, up: 0.25 } },
  /** SJ's diesel trains to Røros and on the Meråker line. */
  roros: { body: '#22366e', roof: '#6d7684', slash: '#e0486a', rake: 0.5, form: 'drop', text: { say: '@sj', ink: '#ffffff', high: 0.24 }, name: { say: '93', ink: '#ffffff', up: 0.19, high: 0.07 } },
  rauma: { body: '#e3e7ea', roof: '#8f979f', nose: '#1f3468', rake: 0.5, form: 'drop', text: { say: '@sj', ink: '#1f3468', high: 0.24 }, name: { say: '93', ink: '#ffffff', up: 0.19, high: 0.07 } },
  /** The carriages behind the red engine on the Nordland line. */
  nordland: { body: '#d9dee2', roof: '#6d7684', skirt: '#22366e', slash: '#e0486a', rake: 0, form: 'coach', text: { say: '@sj', ink: '#22366e', high: 0.24 } },
  /** Go-Ahead, Oslo–Kristiansand–Stavanger. */
  sorlandet: { body: '#1f3f9c', roof: '#8d97a5', skirt: '#18307a', rake: 0.85, form: 'bulb', text: { say: 'GO·AHEAD', ink: '#ffffff', high: 0.13 }, name: { say: 'GO·AHEAD', ink: '#ffffff', high: 0.055, up: 0.28 } },
  flytoget: { body: '#c3cacd', roof: '#98a2a6', doors: '#a9b3b7', rake: 0.95, form: 'bulb', text: { say: 'flytoget', ink: '#3c444a' } },
  /** The newer airport train, type 78: darker, with an orange line all the way round (https://no.wikipedia.org/wiki/Type_78_(motorvognsett)). */
  flytoget78: { body: '#8d9499', roof: '#70777c', doors: '#7b8287', line: '#f07d2c', rake: 0.95, form: 'arrow', text: { say: 'flytoget', ink: '#ffffff', up: 0.32, high: 0.15 }, sign: AMBER },
  /** The Oslo metro. */
  metro: { body: '#eef1f2', roof: '#c3cacd', doors: '#cfd6d9', rake: 0.12, form: 'metro', sign: '#9fe05a', text: { say: 'Ruter#', ink: '#4a5158', high: 0.07, up: 0.9, at: 0.5 } },
  /** The Oslo tram, SL18. */
  oslotram: { body: '#35aee8', roof: '#35aee8', cheek: DARK, chin: '#2b3138', doors: '#1b2027', bars: '#e8bd2c', rake: 0.3, form: 'smile', art: [[DARK, [[-1, 0.38], [1, 0.38], [1, 0.9], [-1, 0.9]]]], text: { say: '#', ink: '#ffffff', high: 0.2, up: 0.24 }, name: { say: '410', ink: '#ffffff', up: 0.245, high: 0.12 }, sign: '#a8f08a' },
  /** Bybanen in Bergen. */
  bybanen: { body: '#e4e7e7', roof: '#e4552b', nose: '#e4552b', cheek: DARK, doors: '#3a3f45', rake: 0.5, form: 'vario', art: [['#33383e', [[-1, 0.34], [1, 0.34], [1, 0.92], [-1, 0.92]]]], text: { say: 'bybanen', ink: '#ffffff', on: '#33383e', up: 0.87, high: 0.09, at: 0.55 }, name: { say: '203', ink: '#3a2a22', up: 0.15, at: 0.5, high: 0.08 }, sign: AMBER },
} satisfies Record<string, RailLivery>
export type Rail = keyof typeof RAIL
/** The journeys in voyages.ts that you can go on with these trains wherever they are. The local ones run on many lines, so a scene says it with `carries`, and only for a train that looks like the one on that journey. */
const SERVICE: Partial<Record<Rail, string[]>> = { bergen: ['bergen'], nordland: ['nordland'], dovre: ['dovre'], roros: ['roros', 'jamtland'], rauma: ['rauma'], sorlandet: ['sorland'], oslotram: ['tram-oslo'], bybanen: ['tram-bergen'] }

/** What runs on rails of its own, and stays when a train that somebody is on needs the line. */
const CITY: unknown[] = ['metro', 'oslotram', 'bybanen'], STREET: unknown[] = ['urbos', 'smile', 'flexity', 'vario']

/** `arm`: this carriage takes the power from the wire. */
type Size = { len: number; h: number; w: number; y?: number; x?: number; arm?: boolean; to?: To }

/** What takes the power from the wire, folded out of the roof. */
const arm = (kit: Kit, o: P, x: number, h: number, w: number, up = true) => { const k = h * (up ? 0.34 : 0.08); kit.box(o, '#3a4048', h * 0.5, h * 0.05, w * 0.5, x, h * 1.08, 0); kit.rod(o, '#3a4048', [x - h * 0.2, h * 1.12, 0], [x + h * 0.22, h * 1.12 + k * 0.5, 0], h * 0.022); kit.rod(o, '#3a4048', [x + h * 0.22, h * 1.12 + k * 0.5, 0], [x - h * 0.1, h * 1.12 + k, 0], h * 0.022); kit.box(o, '#3a4048', h * 0.07, h * 0.03, w * 0.7, x - h * 0.1, h * 1.12 + k, 0) }

type Front = { nose: string; ring?: string; cheek?: string; chin?: string; rise?: number; line?: string; name?: Words | Words[]; sign?: string; /** The sign sits low over the glass, between lamps. */ low?: boolean }
/** The front of what drives, drawn on a skin that leans back and bends around the corners, so that everything on it follows the curve. `deep` is how long it is, and `way` -1 puts it at the other end. */
function head(kit: Kit, o: P, f: Face, c: Front, { a, h, w, deep, way = 1, to }: { a: number; h: number; w: number; deep: number; way?: number; to?: To }) {
  const g = kit.group(o), end = f.front.at(-1)![0], q = end ? deep / end : 0, bend = Math.min(f.round * h, deep * 0.8); if (way < 0) g.rotation.y = Math.PI
  /** A point at height `u`, and `v` from -1 to 1 across. */
  const at = (u: number, v: number, out = 0): [number, number, number] => { const i = Math.max(1, f.front.findIndex(([, y]) => y >= u - 1e-9)), [b, y, k] = f.front[i - 1], [d, e, m] = f.front[i], n = (u - y) / (e - y), back = b + (d - b) * n, lean = Math.atan2((d - b) * q, (e - y) * h); return [a - back * q - bend * (1 - back / (end || 1)) * Math.abs(v) ** 2.4 + h * out * Math.cos(lean), u * h + h * out * Math.sin(lean), (v * (k + (m - k) * n) * w) / 2] }
  const skin = (color: Parameters<Kit['box']>[1], n: number, m: number, f: (i: number, j: number) => [number, number, number]) => { const p: number[] = [], uv: number[] = [], ix: number[] = []; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { p.push(...f(i / n, j / m)); uv.push(i / n, j / m); if (i < n && j < m) { const k = j * (n + 1) + i; ix.push(k, k + 1, k + n + 1, k + 1, k + n + 2, k + n + 1) } } const s = new T.BufferGeometry(); s.setAttribute('position', new T.Float32BufferAttribute(p, 3)); s.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); s.setIndex(ix); s.computeVertexNormals(); return kit.mesh(g, s, color) }
  /** All the way round, from the body on one side to the body on the other. */
  const wrap = (color: string, low: number, high: number, out: number) => { const rows = [low, ...f.front.map(([, u]) => u).filter((u) => u > low && u < high), high]; skin(color, 12, rows.length - 1, (i, j) => { const u = rows[Math.round(j * (rows.length - 1))], v = Math.max(-1, Math.min(1, (0.5 - i) * 2.4)); if (i > 0.01 && i < 0.99) return at(u, v, out); return [a - deep - h * 0.002, u * h, Math.sign(v) * w * (0.5 + out * 0.4)] }) }
  const pane = (color: Parameters<Kit['box']>[1], [low, high, wide, lift = 0, drop = 0, hip = 0]: Pane, out: number, more = 0) => skin(color, 10, 6, (i, j) => { const v = 1 - i * 2, l = low + lift * Math.abs(v) ** 2.2 - more, t = high - drop * Math.abs(v) ** 2.6 + more; return at(Math.min(0.995, l + (t - l) * j), v * (wide * (1 - hip * (1 - j)) + more * 0.9), out) })
  const lamp = (color: Parameters<Kit['box']>[1], [v, u, rw, rh, slant = 0, round]: Eye, s: number, out: number, k: number) => { const wide = (rw * k * h) / (w / 2), e = round ? 1 : 0.55, f = (n: number) => Math.sign(n) * Math.abs(n) ** e; skin(color, 12, 1, (i, j) => { const t = i * Math.PI * 2 * s, x = f(Math.cos(t)) * j, y = f(Math.sin(t)) * j; return at(Math.max(0.01, u + y * rh * k + x * rw * k * slant), s * (v + x * wide), out) }) }
  /** A flat place on the skin for letters. */
  const plate = (u: number, v: number, out: number) => { const [x, y, z] = at(u, v, out), [l] = at(u, v - 0.05), [r, , n] = at(u, v + 0.05), [, , m] = at(u, v - 0.05), [low] = at(Math.max(0, u - 0.03), v), [top] = at(Math.min(1, u + 0.03), v), p = kit.group(g, x, y, z), t = kit.group(p); p.rotation.y = Math.PI / 2 + Math.atan2(l - r, n - m) * (v ? 1 : 0); t.rotation.x = -Math.atan2(low - top, 0.06 * h); return t }
  wrap(c.nose, 0, 1, 0)
  if (c.chin) wrap(c.chin, 0.005, c.rise ?? 0.1, 0.006)
  if (c.line) wrap(c.line, 0.17, 0.215, 0.008)
  for (const s of [-1, 1]) { // the window beside the driver
    const high = f.glass?.[1] ?? 0.8, wall = (color: string, low: number, top: number, from: number, until: number, out: number) => skin(color, 2, 3, (i, j) => { const [x, y, z] = at(low + (top - low) * j, s), k = until + (from - until) * (s > 0 ? i : 1 - i), x1 = a - deep; return [x1 + (x - x1) * k, y, z + (s * w * 0.5 - z) * (1 - k) + s * h * out] })
    if (c.cheek) wall(c.cheek, 0.38, 0.92, 1, 0, 0.006)
    if (deep > h * 0.25 && !f.posts) wall('#10151c', 0.47, high - 0.08, 0.7, 0.02, 0.012)
  }
  if (f.mask) pane(DARK, f.mask, 0.014)
  if (f.glass) { if (c.ring) pane(f.halo ? kit.lit(c.ring) : c.ring, f.glass, 0.02, f.halo ? 0.03 : 0.085); pane(DARK, f.glass, 0.028); if (!f.posts) kit.rod(g, '#525a63', at(f.glass[0] + 0.05, -0.12, 0.034), at(f.glass[0] + (f.glass[1] - f.glass[0]) * 0.62, 0.3, 0.034), h * 0.007) }
  if (f.posts && f.glass) for (const v of f.posts) { const [low, high] = f.glass; skin(c.nose, 1, 3, (i, j) => at(low + (high - low) * j, v + (0.5 - i) * (f.posts!.length > 1 ? 0.05 : 0.11), 0.034)) }
  if (f.lip) skin('#1d232b', 10, 1, (i, j) => { const v = 0.94 - i * 1.88; return at(f.lip! + v * v * 0.05 + j * 0.022, v, 0.008) })
  for (const e of f.eyes ?? []) for (const s of [-1, 1]) { lamp('#20262e', e, s, 0.031, e[5] ? 1.45 : 1.3); if (e[5]) lamp('#aeb6bb', e, s, 0.034, 1.15); lamp(kit.glow('#fff2b8', '#fff7dd'), e, s, 0.038, 0.95) }
  if (f.mouth === 'coupling') { const [x] = at(0.1, 0); kit.box(g, '#23272e', h * 0.16, h * 0.15, w * 0.3, x - h * 0.02, h * 0.01, 0); for (const s of [-1, 1]) { const [x, , z] = at(0.1, s * 0.66); for (const k of [0, 1, 2]) kit.box(g, '#343a42', h * 0.09, h * 0.035, w * 0.2, x + h * 0.01, h * (0.015 + k * 0.045), z) } kit.box(g, '#23272e', h * 0.12, h * 0.07, w * 0.72, a - h * 0.16, -h * 0.06, 0) }
  if (f.mouth === 'grille') { skin('#1d232b', 8, 1, (i, j) => { const v = 0.56 - i * 1.12; return at(0.07 + v * v * 0.06 + j * 0.05, v, 0.01) }); skin('#1d232b', 4, 1, (i, j) => at(0.235 + j * 0.022, 0.2 - i * 0.4, 0.01)) }
  const all = c.sign ? [to ?? []].flat() : [], signs = all.map((say, i) => { const p = plate(f.sign ?? 0.85, 0, c.low ? 0.05 : 0.042), q = all.length > 1 ? kit.live(g) : g; q.add(p.parent!); word(kit, p, say, h * (c.low ? 0.1 : 0.13), 0, 0, 0, { ink: c.sign!, bg: DARK, lit: true, most: w * 0.66 }); q.visible = all.length < 2 || i === (way > 0 ? 0 : 1); return q })
  for (const n of [c.name ?? []].flat()) word(kit, plate(n.up ?? 0.25, n.at ?? 0, 0.042), n.say, h * (n.high ?? 0.1), 0, 0, 0, { ink: n.ink, bg: n.on ?? c.nose, font: n.font, most: w * 0.5 })
  return { g, plate, signs: signs.length > 1 ? signs : [] }
}

/** A carriage of a real type, from FORMS. */
function typed(kit: Kit, o: P, c: RailLivery, f: Shape, { len, h, w, y = 0, arm: wire, to }: Size, front: boolean, rear: boolean) {
  if (f.decks) h *= 1.24
  const signs: P[] = []
  const a = len / 2, D = Math.min(h * (f.front.at(-1)?.[0] ?? 0), len * 0.45), l = rear ? a - D : a, r = front ? a - D : a, mid = (r - l) / 2, long = r + l
  const side = (color: Parameters<Kit['box']>[1], from: number, to: number, up: number, high: number, out: number) => kit.box(o, color, to - from, h * high, w * out, (from + to) / 2, h * up, 0)
  side(c.body, -l, r, 0, 1, 1)
  if (c.art) c.art.forEach(([color, shape], i) => kit.cut(o, color, shape.map(([u, v]): [number, number] => [mid + ((rear && !front ? -u : u) * long) / 2, v * h]), w * (1.006 + i * 0.003)))
  for (const way of [...(front ? [1] : []), ...(rear ? [-1] : [])]) {
    const { g, signs: own } = head(kit, o, { ...f, ...(f.lamps ? { sign: 0.925 } : {}), ...c.face }, { ...c, nose: c.nose ?? c.body, low: !!f.lamps }, { a, h, w, deep: D, way, to }); signs.push(...own)
    if (f.gate) { kit.box(g, '#8d9399', h * 0.04, h * 0.7, w * 0.4, a + h * 0.01, h * 0.14, 0); kit.box(g, DARK, h * 0.05, h * 0.3, w * 0.3, a + h * 0.012, h * 0.48, 0) }
    if (f.lamps) kit.box(g, kit.glow('#ffb84a', '#ffd98a'), h * 0.04, h * 0.07, w * 0.4, a - h * 0.075, h * 0.89, 0)
  }
  // From the bottom up: skirt, line, band, windows, doors.
  if (c.skirt) side(c.skirt, -l, r, 0, 0.17, 1.014)
  if (c.chin) side(c.chin, -l, r, 0.005, 0.115, 1.014)
  if (c.lower) side(c.lower, -l, r, 0, 0.36, 1.01)
  if (c.upper) side(c.upper, -l, r, 0.5, 0.49, 1.01)
  if (c.line) side(c.line, -l, r, 0.17, 0.045, 1.014)
  const pad = h * 0.1, up = f.decks ? 0.17 : f.low ? 0.36 : 0.46, high = f.decks ? 0.22 : f.low ? 0.44 : 0.3
  if (c.band) side(c.band, -l, r, up - 0.07, high + 0.14, 1.014)
  if (f.panes) { const n = Math.max(3, Math.round(f.panes * Math.min(1, long / len + 0.1))), step = (long - pad * 2) / n; for (let i = 0; i < n; i++) side(kit.window, -l + pad + (i + 0.14) * step, -l + pad + (i + 0.86) * step, up, high, 1.03) }
  else side(kit.window, -l + pad * (rear ? 0.2 : 1), r - pad * (front ? 0.2 : 1), up, high, 1.03)
  if (f.decks) for (let i = 0; i < 7; i++) side(kit.window, -l + pad + ((long - pad * 2) / 7) * (i + 0.1), -l + pad + ((long - pad * 2) / 7) * (i + 0.9), 0.66, 0.2, 1.03)
  const door = Math.min(len * (f.low ? 0.13 : 0.075), h * (f.low ? 0.62 : 0.42)), paint = c.doors ?? c.ends ?? c.body
  for (const u of f.doors) { const x = mid + u * long * (front || rear ? 0.92 : 1); side(paint, x - door / 2, x + door / 2, 0.05, f.decks ? 0.5 : 0.82, 1.045); for (const v of f.low ? [-1, 1] : [0]) side(kit.window, x + v * door * 0.24 - door * (f.low ? 0.17 : 0.26), x + v * door * 0.24 + door * (f.low ? 0.17 : 0.26), f.decks ? 0.24 : 0.42, f.decks ? 0.24 : 0.34, 1.055); if (c.bars) for (const v of [-0.5, -0.04, 0.04, 0.5]) side(c.bars, x + v * door - h * 0.012, x + v * door + h * 0.012, 0.07, 0.78, 1.06) }
  for (const t of [c.text ?? []].flat()) {
    // In the widest gap between the doors, under the windows.
    const back = rear && !front, cuts = [-l, ...f.doors.flatMap((u) => { const x = mid + u * long * (front || rear ? 0.92 : 1); return [x - door / 2, x + door / 2] }), r], gaps = cuts.flatMap((x, i) => (i % 2 ? [] : [[x, cuts[i + 1]]])), [from, to] = gaps.reduce((m, g) => (g[1] - g[0] > m[1] - m[0] + (back ? -1e-6 : 1e-6) ? g : m)), floor = c.skirt ? 0.19 : 0.05, high = t.high ?? Math.min(0.2, up - floor - 0.03), v = t.up ?? (floor + up - 0.01) / 2
    words(kit, o, t.say, h * high, t.at === undefined ? (from + to) / 2 + (c.slash ? long * (back ? 0.12 : -0.12) : 0) : mid + ((back ? -t.at : t.at) * long) / 2, h * v, w * 1.05, { ink: t.ink, bg: t.on ?? c.lower ?? c.body, font: t.font, most: (to - from) * 0.8 })
  }
  if (c.slash) { const u = front ? r - h * 0.5 : rear ? -l + h * 0.5 : r - h * 0.45; kit.cut(o, c.slash, [[u - h * 0.28, 0], [u - h * 0.08, 0], [u + h * 0.32, h], [u + h * 0.12, h]], w * 1.05) }
  // The roof, and the rubber between the carriages.
  side(c.roof, -l + h * 0.04, r - h * 0.04, 0.97, 0.09, 0.86)
  if (f.box) for (const u of [-0.3, 0.02, 0.32]) kit.box(o, '#7f888b', long * 0.2, h * 0.13, w * 0.6, mid + u * long, h * 1.05, 0)
  if (!f.box && !f.ribs && f.front.length) for (const u of wire ? [-0.36, 0.36] : [-0.25, 0.25]) kit.box(o, '#868d92', long * 0.2, h * 0.07, w * 0.56, mid + u * long, h * 1.05, 0)
  if (f.ribs) for (let i = 0; i < f.ribs; i++) if (!wire || Math.abs((i + 0.5) / f.ribs - 0.5) > 0.2) kit.box(o, '#6f767b', h * 0.07, h * 0.05, w * 0.6, mid + ((i + 0.5) / f.ribs - 0.5) * long * 0.9, h * 1.05, 0)
  if (wire) arm(kit, o, mid, f.box ? h * 1.06 : h, w)
  for (const s of [...(front ? [] : [1]), ...(rear ? [] : [-1])]) kit.box(o, '#2b2f37', h * 0.16, h * 0.8, w * 0.78, s * (a + h * 0.06), h * 0.06, 0)
  // The wheels. Under a nose they stay behind where it bends, or they stick out in front of it.
  if (y > 0.015) for (const s of [-1, 1]) { const long = f.low ? h * 0.5 : len * 0.2, nose = s > 0 ? front : rear, back = h * (f.front[0]?.[0] ?? 0) + Math.min(f.round * h, D * 0.8); kit.box(o, '#262a33', long, y, w * (nose ? Math.min(0.72, (f.front[0]?.[2] ?? 1) * 0.84) : 0.72), s * Math.min((f.low ? 0.42 : 0.33) * len, nose ? a - back - h * (STREET.includes(c.form) ? 0.4 : 0.15) - long / 2 : Infinity), -y, 0) }
  if (y > 0.015 && !f.low) kit.box(o, '#4b5058', len * 0.3, y * 0.5, w * 0.6, 0, -y * 0.5, 0)
  return signs
}

/** One carriage, in one of the colours above or in those of another country. `nose` 1 or -1 puts a driver's cab at that end, 2 at both. `y` is the bottom of the body. */
export function railcar(kit: Kit, g: P, name: Rail | RailLivery, { len, h, w, y = 0.05, x = 0, nose = 0, arm: wire, to }: Size & { nose?: -1 | 0 | 1 | 2 }) {
  tag(g, typeof name === 'string' ? name : 'train')
  if (typeof name === 'string' && name in SERVICE) carries(g, ...SERVICE[name]!)
  if (!CITY.includes(name) && !(typeof name === 'object' && STREET.includes(name.form))) g.userData.train = true
  const c: RailLivery = typeof name === 'string' ? RAIL[name] : name, a = len / 2, back = h * 0.9 * c.rake, front = nose === 1 || nose === 2, rear = nose === -1 || nose === 2
  const o = kit.group(g, x, y, 0), chin = Math.min(h * 0.12, back)
  if (c.form) { const signs = typed(kit, o, c, FORMS[c.form], { len, h, w, y, arm: wire, to }, front, rear); if (signs.length) g.userData.signs = [...(g.userData.signs ?? []), ...signs]; return g }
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
  return Object.assign<Draw, { hauled: boolean }>((g, i, all) => { const n = Math.min(all, cars); if (i >= n) return; if (hauled && !i) engine(kit, g, name as keyof typeof ENGINES, size); else railcar(kit, g, name, { arm: !hauled && i === 1 && !['drop', 'metro'].includes(RAIL[name].form), ...size, nose: hauled || (i && i < n - 1) ? 0 : i ? -1 : 1 }); if (voyages.length) carries(g, ...voyages) }, { hauled })
}

/** `tail` is the colour of the back part, `mark` a field on the side, and `mask` makes the front below the glass black. */
export type BusLivery = { body: string; front?: string; rear?: string; roof?: string; skirt?: string; slash?: string; mark?: string; mask?: boolean; text?: Words | Words[]; name?: Words | Words[]; art?: Art; face?: Partial<Face> }
/** The lamps of a Yutong stand upright at the corners. */
const TALL: Partial<Face> = { eyes: [[0.86, 0.22, 0.036, 0.095]] }
const LOGO = { up: 0.22, high: 0.17, at: 0.18 }
// Most of them have no name on the side, only a small sign, so that is all they get here.
const BUS = {
  /** Ruter in the city of Oslo, and Ruter in Akershus around it: a small name beside the driver and a # on the side (photos of 2025 and 2026 at https://commons.wikimedia.org/wiki/Category:Buses_in_Oslo). */
  oslo: { body: '#dd2a33', text: [{ say: '#', ink: '#ffffff', up: 0.24, high: 0.2, at: -0.24 }, { say: 'Ruter#', ink: '#ffffff', up: 0.38, high: 0.08, at: 0.64 }], face: TALL },
  akershus: { body: '#8cc63e', text: [{ say: '#', ink: '#ffffff', up: 0.24, high: 0.2, at: -0.24 }, { say: 'Ruter#', ink: '#ffffff', up: 0.38, high: 0.08, at: 0.64 }] },
  /** Lime green (the photo at https://no.wikipedia.org/wiki/Brakar). */
  brakar: { body: '#8fc31f', art: [['#a9d33a', [[-1, 0.02], [-0.1, 0.02], [-0.3, 0.46], [-1, 0.46]]]], name: { say: 'Brakar', ink: '#ffffff', up: 0.3, at: 0.45, high: 0.07 } },
  innlandet: { body: '#f3f5f3', art: [['#3f9a78', [[-1, 0.1], [-0.72, 0.2], [-0.5, 0.12], [-0.2, 0.26], [0.1, 0.12], [0.4, 0.2], [0.4, 0.15], [0.1, 0.06], [-0.2, 0.2], [-0.5, 0.06], [-0.72, 0.14], [-1, 0.04]]], ['#23272e', [[0.44, 0.02], [0.52, 0.02], [0.62, 0.97], [0.5, 0.97]]]], name: { say: 'Innlandstrafikk', ink: '#2f5f4c', up: 0.28, high: 0.07 } },
  /** White, with slanting fields of green and a round sign with an A in it. */
  agder: { body: '#f3f5f3', art: [['#2f9a5c', [[-0.16, 0.02], [0.02, 0.02], [0.12, 0.46], [-0.06, 0.46]]], ['#2f9a5c', [[-0.86, 0.02], [-0.74, 0.02], [-0.64, 0.46], [-0.76, 0.46]]]], text: { say: '@agder', ink: '#16a06a', ...LOGO, at: -0.34 }, face: TALL },
  kolumbus: { body: '#e3e7e8', front: '#35c977', roof: '#35c977', name: { say: 'Kolumbus', ink: '#ffffff', up: 0.28, high: 0.08 } },
  skyss: { body: '#e8eaea', front: '#e8622c', roof: '#e8622c', art: [['#c9cdcf', [[-0.86, 0.02], [-0.74, 0.02], [-0.62, 0.48], [-0.74, 0.48]]], ['#e8622c', [[-0.4, 0.02], [-0.34, 0.02], [-0.22, 0.48], [-0.28, 0.48]]]], text: { say: 'skyss', ink: '#33383d', up: 0.24, high: 0.1, at: 0.3 }, name: { say: 'skyss', ink: '#33383d', up: 0.29, at: 0.42, high: 0.11 } },
  fram: { body: '#f3f5f6', rear: '#2468ae', text: { say: 'FRAM', ink: '#2468ae' }, name: { say: 'FRAM', ink: '#2468ae' } },
  atb: { body: '#b4cc33', rear: '#36424f', roof: '#36424f', text: { say: '@atb', ink: '#36424f', up: 0.24, high: 0.26, at: 0.3 }, name: { say: '@atb', ink: '#36424f', up: 0.28, high: 0.13 } },
  nordland: { body: '#a9bb2f', roof: '#2a2d33' },
  /** White, with the arms of the county and a field of blue (the photo at https://no.wikipedia.org/wiki/Svipper). */
  svipper: { body: '#f4f5f4', art: [['#7f9fc4', [[-0.6, 0.26], [0.2, 0.26], [0.2, 0.46], [-0.6, 0.46]]], ['#e04a34', [[0.34, 0.14], [0.42, 0.14], [0.42, 0.4], [0.34, 0.4]]]] },
  /** Since 2026 with the name of the county on it (the photo at https://no.wikipedia.org/wiki/Snelandia). */
  snelandia: { body: '#f6c718', art: [['#fbe9a0', [[-1, 0.5], [-0.7, 0.42], [-0.35, 0.2], [0, 0.02], [0.1, 0.02], [-0.25, 0.26], [-0.66, 0.5], [-1, 0.6]]]], text: { say: 'FINNMARK', ink: '#22252b' } },
} satisfies Record<string, BusLivery>
export type Bus = keyof typeof BUS
/** Nearly upright, with glass from the belt to the roof. */
const COACH: Face = { front: [[0.3, 0, 0.95], [0, 0.12, 1], [0, 0.42, 1], [0.35, 0.86, 0.985], [1, 1, 0.95]], round: 0.12, glass: [0.37, 0.975, 0.95, 0.05, 0.03, 0.01], eyes: [[0.76, 0.21, 0.085, 0.042, 0.35]], mouth: 'grille', sign: 0.87 }

/** A bus in the colours of the county. `y` is the bottom of the body; the wheels stand on 0. A long bus is two halves: `joint` -1 is the front one, 1 the one behind. People get on at +z, the right-hand side. `to` is the line and where it ends, for a bus that comes back two of them, and `says` changes from one to the other. */
export function bus(kit: Kit, g: P, name: Bus | BusLivery, { len, h, w, y = 0.05, x = 0, joint = 0, to }: Size & { joint?: -1 | 0 | 1 }) {
  tag(g, typeof name === 'string' ? name : 'bus')
  const c: BusLivery = typeof name === 'string' ? BUS[name] : name, a = len / 2, o = kit.group(g, x, y, 0), r = Math.min(h * 0.24, y + h * 0.16), ahead = joint !== 1, behind = joint !== -1, nose = c.front ?? c.body, deep = h * 0.16, e = ahead ? a - deep : a
  const side = (color: string, shape: [number, number][], wide: number) => kit.cut(o, color, shape.map(([u, v]): [number, number] => [Math.min(u * a, e), v * h]), w * wide)
  kit.box(o, c.body, a + e, h, w, (e - a) / 2)
  if (c.skirt) kit.box(o, c.skirt, a + e, h * 0.14, w * 1.012, (e - a) / 2, 0, 0)
  if (c.slash) for (const u of [-0.32, -0.22]) kit.cut(o, c.slash, [[u * len, 0], [u * len + len * 0.05, 0], [u * len + len * 0.05 + h * 0.6, h], [u * len + h * 0.6, h]], w * 1.014)
  if (c.rear && behind) side(c.rear, [[-1.005, 0], [-0.3, 0], [-0.55, 1], [-1.005, 1]], 1.014)
  if (c.front && ahead) side(c.front, [[1, 0], [0.62, 0], [0.42, 1], [1, 1]], 1.014)
  if (c.art) c.art.forEach(([color, shape], i) => side(color, shape, 1.016 + i * 0.003))
  kit.box(o, kit.window, len * 0.93 - (ahead ? deep * 0.7 : 0), h * 0.38, w * 1.03, len * 0.01, h * 0.5, 0)
  for (const u of [-0.3, -0.13, 0.03, 0.22, 0.35]) kit.box(o, '#1d222a', len * 0.014, h * 0.39, w * 1.034, u * len, h * 0.495, 0)
  if (c.mark) kit.box(o, c.mark, len * 0.24, h * 0.16, w * 1.034, -len * 0.12, h * 0.22, 0)
  for (const u of ahead ? [0.4, 0.1] : [0.1]) { kit.box(o, '#1d222a', len * 0.1, h * 0.84, w * 0.02, u * len, h * 0.05, w * 0.512); for (const v of [-1, 1]) kit.box(o, kit.window, len * 0.036, h * 0.7, w * 0.02, u * len + v * len * 0.023, h * 0.13, w * 0.518) }
  for (const t of [c.text ?? []].flat()) for (const s of [-1, 1]) { const m = word(kit, o, t.say, h * (t.high ?? 0.2), t.at === undefined ? -len * (s > 0 ? 0.08 : 0.01) : (s > 0 && t.at > 0.55 ? 0.28 : t.at / 2) * len, h * (t.up ?? 0.28), s * w * 0.516, { ink: t.ink, bg: t.on ?? c.body, font: t.font, most: len * (s > 0 ? 0.24 : 0.36) }); if (m && s < 0) m.rotation.y = Math.PI }
  if (ahead) {
    const { g: front, plate } = head(kit, o, { ...COACH, ...(c.mask ? { mask: [0.15, 0.5, 0.97, 0.02, 0] as Pane } : {}), ...c.face }, { nose, name: [c.name ?? []].flat().map((n) => (c.mask ? { on: DARK, ...n } : n)) }, { a, h, w, deep })
    for (const s of [-1, 1]) { kit.rod(front, '#23272e', [a - deep, h * 0.96, s * w * 0.5], [a + h * 0.06, h * 0.84, s * w * 0.57], h * 0.018); kit.box(front, '#23272e', h * 0.07, h * 0.2, w * 0.08, a + h * 0.05, h * 0.66, s * w * 0.57) }
    // The sign over the driver, and a small one beside the door.
    const all = [to ?? []].flat(), signs = all.map((say) => { const q = all.length > 1 ? kit.live(o) : kit.group(o), p = plate(0.87, 0, 0.042); q.add(p.parent!); word(kit, p, say, h * 0.17, 0, 0, 0, { ink: AMBER, bg: DARK, lit: true, most: w * 0.84 }); word(kit, q, say, h * 0.1, len * 0.25, h * 0.82, w * 0.519, { ink: AMBER, bg: '#1d222a', lit: true, most: len * 0.17 }); return q })
    if (signs.length > 1) { g.userData.signs = signs; says(g, 0) }
  }
  if (behind) { kit.box(o, '#1b2029', len * 0.01, h * 0.34, w * 0.78, -a, h * 0.54, 0); kit.box(o, '#1b2029', len * 0.008, h * 0.1, w * 0.5, -a, h * 0.14, 0); for (const v of [-1, 1]) kit.box(o, kit.glow('#ff5a3c', '#b3261e'), len * 0.012, h * 0.2, w * 0.08, -a, h * 0.2, v * w * 0.43) }
  kit.box(o, c.roof ?? c.body, a + e - h * 0.1, h * 0.07, w * 0.9, (e - a) / 2, h, 0); kit.box(o, '#8b9297', len * 0.24, h * 0.07, w * 0.6, -len * 0.18, h * 1.06, 0)
  for (const u of [-0.29, 0.27]) for (const s of [-1, 1]) { kit.disk(o, '#22202b', r, w * 0.1, u * len, r - y, s * w * 0.48 - w * 0.05, r, 12).rotation.x = Math.PI / 2; kit.disk(o, '#aeb4b9', r * 0.48, w * 0.02, u * len, r - y, s * w * 0.535 - w * 0.01, r * 0.48, 8).rotation.x = Math.PI / 2 }
  return g
}
/** Turns the signs of a bus or a carriage with two places to go: 0 is the first of them, and 1 the other. A train that backs out again needs no help: each end has its own. */
export const says = (g: P, i: number) => { (g.userData.signs as P[] | undefined)?.forEach((q, k) => { q.visible = k % 2 === i }); if (g.userData.turns) g.children.forEach((c) => says(c, i)) }
/** The same by where its nose points: the first place as long as that is more or less along `x`, `z` on the map. */
export const bound = (g: P, x: number, z: number) => says(g, Math.cos(g.rotation.y) * x - Math.sin(g.rotation.y) * z > 0 ? 0 : 1)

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
/** What a train says that somebody is on. It always runs with its first carriage in front, so it needs only one of the two places. On a map where it backs out again nobody says `home`, and it keeps both. */
export const bounds = (to: To | undefined, home?: boolean) => (home === undefined || typeof to !== 'object' ? to : to[home ? 1 : 0])
/** The same for a train without an engine, `n` carriages long, with a cab at both ends. */
export const multiple = (name: Rail | RailLivery, n: number, to?: To) => (kit: Kit, g: P, i: number, home?: boolean) => void railcar(kit, g, name, { len: 0.28, h: 0.13, w: 0.12, y: 0.03, nose: i ? (i === n - 1 ? -1 : 0) : 1, to: bounds(to, home) })
/** A tram on the map of its own town, as large as the ones that go there every day. */
export const tram = (name: Rail | RailLivery, n: number, size: Size) => (kit: Kit, g: P, i: number, home?: boolean) => void railcar(kit, g, name, { ...size, to: bounds(size.to, home), nose: i ? (i === n - 1 ? -1 : 0) : n > 1 ? 1 : 2 })
export const osloTram = tram('oslotram', 2, { len: 0.62, h: 0.24, w: 0.19, y: 0.03, to: ['12 Kjelsås', '12 Majorstuen'] })
export const bybanen = tram('bybanen', 3, { len: 0.48, h: 0.21, w: 0.19, y: 0.04, to: ['1 Bergen lufthavn', '1 Byparken'] })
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
