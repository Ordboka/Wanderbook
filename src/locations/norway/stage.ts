// What Norway's celebration and the national song share: where there is room at sea, which county is where, the flag, and the cameras for a wide and for a narrow screen.
import * as T from 'three'
import { TAU, dice } from '@/engine/ease'
import type { Kit } from '@/engine/kit'
import type { Cue, Shot, Stagehand } from '@/engine/party'
import type { Voice } from '@/engine/sound'
import { away } from '@/engine/stagecraft'
import { readTerrain, type TerrainData } from '@/engine/terrain'
import { counties } from './counties'
import shires from './counties.json'
import data from './terrain.json'

export type County = keyof typeof shires
export const COUNTIES = Object.keys(shires) as County[]
export const RED = '#ba0c2f', WHITE = '#ffffff', BLUE = '#00205b'

export const isTall = () => typeof innerWidth !== 'undefined' && innerWidth / innerHeight < 0.8
/** Seen from the south-east, the coast runs from left to right. */
export const COAST = 54.5
export interface View { at: number; yaw?: number; pitch: number; near: number; /** `near` on a phone. */ high?: number; target: [number, number, number] | T.Vector3 }
/** Shots with a compass direction instead of a turn: a phone opens this map from another side. `near` 1 is 48 units away on both. */
export const views = (tall: boolean, list: View[]): Shot[] => list.map(({ yaw = 6, near, high, target, ...s }) => ({ ...s, turn: yaw - (tall ? -36 : 6), near: tall ? ((high ?? near * 0.95) * 48) / 43 : near, target: Array.isArray(target) ? target : (target.toArray() as [number, number, number]) }))

const ALONG = [Math.sin(0.62), -Math.cos(0.62)], OUT = [-Math.cos(0.62), -Math.sin(0.62)]
/** A spot in the Norwegian Sea: `u` along the coast to the north, and `v` from the middle of the map out to sea. There is water from about v 4 to 11.5. */
export const sea = (u: number, v: number, y = 0, out = new T.Vector3()) => out.set(-3.75 + u * ALONG[0] + v * OUT[0], y, -2.5 + u * ALONG[1] + v * OUT[1])
export const seaward = (x: number, z: number): [u: number, v: number] => [(x + 3.75) * ALONG[0] + (z + 2.5) * ALONG[1], (x + 3.75) * OUT[0] + (z + 2.5) * OUT[1]]

let read: ReturnType<typeof readTerrain> | undefined, known: ReturnType<typeof counties> | undefined
export function land() { const l = (read ??= readTerrain(data as TerrainData, { rise: 0.74, size: 1.4 })); return { ...l, floor: (x: number, z: number) => Math.max(0, l.height(x, z)), of: (x: number, z: number) => (known ??= counties(l.locate, l.height)).of(x, z) } }

/** Whatever lies or sails where `busy` says yes is gone while the show is on. */
export function clear({ root }: Pick<Stagehand, 'root'>, busy: (x: number, z: number) => boolean, when = () => true) {
  for (const o of [...(root.parent?.children ?? [])]) if (o !== root && o.userData.live && (o.position.x || o.position.z)) away(root, o, () => busy(o.position.x, o.position.z) && when())
}

/** Which county is where, as a picture for a shader: r is its number (of 255) and g how far it is along the country, from the southern tip to the North Cape. b is how far it is from the coast to the border at that place. Transparent is sea or somebody else's. */
export function atlas() {
  const { height, of } = land(), S = 0.16, X = -24, Z = -23, W = 256, H = 272, d = new Uint8Array(W * H * 4)
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) { const x = X + c * S, z = Z + r * S; if (height(x, z) <= -0.02) continue; const k = of(x, z); if (!k) continue; d.set([COUNTIES.indexOf(k), Math.max(0, Math.min(255, ((seaward(x, z)[0] + 25) / 46) * 255)), 0, 255], (r * W + c) * 4) }
  // How broad the country is at every g, smoothed, so that something laid along it does not fray.
  const lo = new Float32Array(256).fill(99), hi = new Float32Array(256).fill(-99), each = (f: (o: number, g: number, v: number) => void) => { for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) { const o = (r * W + c) * 4; if (d[o + 3]) f(o, d[o + 1], seaward(X + c * S, Z + r * S)[1]) } }
  each((_, g, v) => { lo[g] = Math.min(lo[g], v); hi[g] = Math.max(hi[g], v) }); const calm = (a: Float32Array, g: number) => { let s = 0, n = 0; for (let i = -9; i <= 9; i++) { const v = a[g + i]; if (v !== undefined && Math.abs(v) < 90) { s += v; n++ } } return s / Math.max(1, n) }
  each((o, g, v) => { d[o + 2] = 255 * Math.min(1, Math.max(0, (calm(hi, g) - v) / (calm(hi, g) - calm(lo, g)))) })
  const map = new T.DataTexture(d, W, H); map.needsUpdate = true
  return { map, uv: `(at.xz-vec2(${X.toFixed(1)},${Z.toFixed(1)}))/vec2(${(W * S).toFixed(3)},${(H * S).toFixed(3)})+vec2(${(0.5 / W).toFixed(5)},${(0.5 / H).toFixed(5)})` }
}


/** A little flag for a hand, along +x, its foot at y 0. */
export function pennant(kit: Kit, p: T.Object3D, h = 0.4, w = 0.24) {
  const t = (w * 16) / 22, y = h - t
  kit.rod(p, '#f2efe8', [0, 0, 0], [0, h, 0], 0.009); kit.box(p, RED, w, t, 0.008, w / 2, y, 0); kit.box(p, WHITE, w, t * 0.25, 0.012, w / 2, y + t * 0.375, 0); kit.box(p, WHITE, w * 0.18, t, 0.012, w * 0.36, y, 0); kit.box(p, BLUE, w, t * 0.125, 0.016, w / 2, y + t * 0.4375, 0); kit.box(p, BLUE, w * 0.09, t, 0.016, w * 0.36, y, 0)
}

/** Music in bars: every line has one entry for each bar, in the notation of `sound.tune`. An empty entry is silence. */
export function score({ sound }: Pick<Stagehand, 'sound'>, from: number, bpm: number, beats: number, lines: { voice: Voice; vol: number; up?: number; bars: string[] }[]): Cue[] {
  const long = (beats * 60) / bpm
  return lines.flatMap(({ voice, vol, up = 0, bars }) => bars.flatMap((bar, i): Cue[] => (bar.trim() ? [[from + i * long, () => { for (const part of bar.split('|')) sound.tune(part.replace(/(^|\s)(\d+)/g, (_, s, n) => `${s}${+n + up}`), { bpm, voice, vol }) }]] : [])))
}
export { TAU, dice }
