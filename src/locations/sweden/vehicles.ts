// The real colours of what runs in Sweden today. The shapes are the ones Norway uses: carriages, buses and ferries that point along +x.
// Trains checked against the photos at https://www.nic.funet.fi/pub/pics/railways/Sweden/. A county adds what it needs here, with where it was seen.
import type * as T from 'three'
import type { Kit } from '@/engine/kit'
import { bus as anyBus, railcar as anyRailcar, type BusLivery, type RailLivery } from '@/locations/norway/vehicles'

const RAIL = {
  /** SJ's fast trains, X2000 and SJ 3000: grey, with a dark front. Between the big cities. */
  sj: { body: '#c9cdd0', roof: '#9aa0a6', nose: '#4a4f57', rake: 0.8 },
  /** Tåg i Bergslagen: white and brown, with a red top. Dalarna, Gävle, Örebro, Västerås. */
  bergslagen: { body: '#ece9e2', roof: '#b04a3c', skirt: '#ece9e2', nose: '#ece9e2', doors: '#6e5b4e', rake: 0.55 },
  /** Inlandsbanan's old railbuses, from Mora or Östersund to Gällivare. */
  inland: { body: '#e4e6e4', roof: '#9aa3a7', skirt: '#cf2f3a', rake: 0.08 },
  /** Norrtåg: blue with a yellow top. Everything north of Sundsvall. */
  norr: { body: '#1f5fb4', roof: '#f0b83a', nose: '#2a6cc4', rake: 0.7 },
  /** Mälartåg: white with a blue front, two floors. Around Lake Mälaren. */
  malar: { body: '#eef0f1', roof: '#d9dde0', nose: '#2456b8', doors: '#c8404a', rake: 0.55 },
  /** Västtågen: white and grey, with a yellow band around the front. */
  vast: { body: '#e6e8ea', roof: '#f0b428', nose: '#f0b428', skirt: '#e6e8ea', rake: 0.6 },
  /** Pågatåg: purple. Skåne. */
  paga: { body: '#6f74c4', roof: '#8b90d4', nose: '#7d82d0', rake: 0.6 },
  /** Öresundståg: grey, with a black front that is as flat as a door. */
  oresund: { body: '#b9bdc2', roof: '#8d939a', nose: '#3a3438', rake: 0.05 },
  /** Krösatåg: white, with a yellow front. Småland. */
  krosa: { body: '#f1f1ec', roof: '#f3cf1f', nose: '#f3cf1f', rake: 0.6 },
  /** Östgötapendeln: white, red and orange. */
  ostgota: { body: '#f4f4f1', roof: '#dfe2e3', nose: '#f7f7f4', slash: '#e2392f', doors: '#ee7d2b', rake: 0.6 },
  /** Upptåget: grey with a red front. */
  upp: { body: '#aeb0b2', roof: '#c8323a', nose: '#d2303a', rake: 0.6 },
  /** Värmlandstrafik: white with a yellow top and a green line. */
  varmland: { body: '#eef0ee', roof: '#f0b83a', nose: '#f3c14c', skirt: '#4f9a4c', rake: 0.6 },
  /** X-tåget, Gävleborg: grey and white, with red. */
  xtag: { body: '#d6d8da', roof: '#d2303a', nose: '#e0453f', slash: '#d2303a', rake: 0.6 },
  /** Norrtåg, from the four counties of the north: blue, with yellow under the roof and around the front. */
  norrtag: { body: '#2f4fae', roof: '#e9a63a', nose: '#e9a63a', skirt: '#263c80', rake: 0.75 },
  /** SL's commuter trains (X60) around Stockholm: white, with blue doors and a blue sweep around the dark front. */
  pendel: { body: '#eef1f5', roof: '#dfe4ea', nose: '#3f8fd0', doors: '#2f7fc6', rake: 0.6 },
  /** Roslagsbanan (X10p), the narrow line to Täby and Kårsta: light blue, with a grey skirt. */
  roslag: { body: '#5aa6d6', roof: '#aeb8bf', skirt: '#8b969d', nose: '#5aa6d6', doors: '#4a94c6', rake: 0.08 },
  /** The airport train to Arlanda. */
  arlanda: { body: '#f0ce22', roof: '#dcdde0', rake: 0.95 },
} satisfies Record<string, RailLivery>
export type Rail = keyof typeof RAIL
type Look = Omit<Parameters<typeof anyRailcar>[3], 'nose'>
/** One carriage. `nose` 1 or -1 puts a driver's cab at that end, 2 at both. */
export const railcar = (kit: Kit, g: T.Object3D, name: Rail, look: Look & { nose?: -1 | 0 | 1 | 2 }) => { g.name ||= `vehicle ${name}`; return anyRailcar(kit, g, RAIL[name], look) }
/** A whole train, ready for `run` and `shuttle` in land.ts, which want carriages .48 apart. */
export const train = (kit: Kit, root: T.Object3D, name: Rail, n: number, { len = 0.44, h = 0.17, w = 0.16 } = {}) => Array.from({ length: n }, (_, i) => railcar(kit, kit.live(root), name, { len, h, w, nose: n === 1 ? 2 : i ? (i === n - 1 ? -1 : 0) : 1 }))

const BUS = {
  /** SL in Stockholm: the ordinary red ones. */
  sl: { body: '#d3222c' },
  /** Skånetrafiken: yellow between the towns, green inside them (https://sv.wikipedia.org/wiki/Skånetrafiken). */
  skane: { body: '#f2b61d' },
  skaneCity: { body: '#4f9a3c' },
  /** Östgötatrafiken: red, with orange and a white line across (photos at https://sv.wikipedia.org/wiki/Östgötatrafiken). */
  ostgota: { body: '#d52f38', slash: '#f0913a' },
  /** Blekingetrafiken: red all over (https://sv.wikipedia.org/wiki/Blekingetrafiken). */
  blekinge: { body: '#d5252f' },
} satisfies Record<string, BusLivery>
export type Bus = keyof typeof BUS
export const bus = (kit: Kit, g: T.Object3D, name: Bus, look: Parameters<typeof anyBus>[3]) => { g.name ||= `vehicle ${name}`; return anyBus(kit, g, BUS[name], look) }
