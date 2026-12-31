// What the celebrations in shows/ share: where there is room at sea, which county is where, the flag, and the cameras for a wide and for a narrow screen.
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
/** The flag, 22 wide and 16 high: 0 is red, 1 white and 2 blue. */
export const flag = (x: number, y: number) => ((x >= 7 && x < 9) || (y >= 7 && y < 9) ? 2 : (x >= 6 && x < 10) || (y >= 6 && y < 10) ? 1 : 0)

export const isTall = () => typeof innerWidth !== 'undefined' && innerWidth / innerHeight < 0.8
/** Seen from the south-east, the coast runs from left to right. */
export const COAST = 54.5
export interface View { at: number; yaw?: number; pitch: number; near: number; /** `near` on a phone. */ high?: number; target: [number, number, number] | T.Vector3 }
/** Shots with a compass direction instead of a turn: a phone opens this map from another side. `near` 1 is 48 units away on both. */
export const views = (tall: boolean, list: View[]): Shot[] => list.map(({ yaw = 6, near, high, target, ...s }) => ({ ...s, turn: yaw - (tall ? -36 : 6), near: tall ? ((high ?? near * 0.95) * 48) / 43 : near, target: Array.isArray(target) ? target : (target.toArray() as [number, number, number]) }))
/** A camera that follows something. It trails its goal, so it aims ahead. */
export function chase(f: (t: number) => T.Vector3, from: number, to: number, look: (t: number) => Omit<View, 'at' | 'target'>, { step = 0.25, ahead = 0.25, up = 0.3 } = {}): View[] {
  const out: View[] = [], calm = (t: number) => { const v = new T.Vector3(); for (let i = -4; i <= 4; i++) v.add(f(Math.min(to, Math.max(from, t + i * 0.12)))); return v.divideScalar(9) }
  for (let t = from; t <= to + 1e-6; t += step) { const v = calm(t + ahead); out.push({ at: t, ...look(t), target: [v.x, v.y * 0.5 + up, v.z] }) }
  return out
}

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
export const isNorway = (x: number, z: number) => land().height(x, z) > -0.15

/** Cloth in the colours of the flag, hanging from x 0 with its middle at y 0. `blow(t, much)` lets the wind at it. */
export function banner(parent: T.Object3D, wide: number, high = (wide * 16) / 22) {
  const NX = 66, NY = 32, pos = new Float32Array((NX * NY) * 12), col = new Float32Array((NX * NY) * 12), ix: number[] = [], c = new T.Color(), at: [number, number][] = []
  for (let x = 0; x < NX; x++) for (let y = 0; y < NY; y++) { const q = at.length; c.set([RED, WHITE, BLUE][flag(((x + 0.5) / NX) * 22, ((y + 0.5) / NY) * 16)]); for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { c.toArray(col, at.length * 3); at.push([(x + a) / NX, (y + b) / NY]) } ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2) }
  const g = new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(pos, 3)).setAttribute('normal', new T.BufferAttribute(new Float32Array(pos.length), 3)).setAttribute('color', new T.BufferAttribute(col, 3)).setIndex(ix), cloth = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: T.DoubleSide }), m = new T.Mesh(g, cloth)
  // The sun shines through it.
  cloth.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*.42;') }
  m.userData.keep = m.userData.ghost = true; m.frustumCulled = false; m.castShadow = true; parent.add(m)
  return {
    m,
    /** `open` 0 is a bundle at the pole, 1 is all of it. */
    blow(t: number, much = 1, open = 1) {
      const n = g.attributes.normal.array as Float32Array
      at.forEach(([a, b], i) => { const w = a * 9 - t * 5.5 + b * 1.2, k = much * wide * 0.055 * Math.min(1, a * 2.2), s = Math.cos(w) * 9 * 0.055 * much * Math.min(1, a * 2.2), l = 1 / Math.hypot(1, s); pos.set([a * wide * open, (b - 0.5) * high + Math.sin(w * 0.7 + 1) * k * 0.35 - (1 - open) * a * high * 0.7, Math.sin(w) * k], i * 3); n.set([-s * l, 0, l], i * 3) })
      g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true
    },
  }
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
/** Drums, for as many bars as there are strings: x is a big one, o a small one, - nothing. */
export function drums({ sound }: Pick<Stagehand, 'sound'>, from: number, step: number, bars: string, vol = 0.16): Cue[] {
  return [...bars.replace(/ /g, '')].flatMap((c, i): Cue[] => (c === '-' ? [] : [[from + i * step, () => (c === 'x' ? (sound.note(31, { voice: 'wood', dur: 0.22, vol: vol * 1.7 }), sound.hiss({ from: 200, to: 60, dur: 0.12, vol: vol * 0.8 })) : sound.hiss({ from: 3200, to: 1800, dur: 0.06, vol: vol * 0.5 }))]]))
}
/** A path over the hills through real places. `at(k)` is on the ground, and `way(k)` the rotation.y for something that faces +x. */
export function trek(places: [lat: number, lon: number][]) {
  const { locate, floor } = land(), c = new T.CatmullRomCurve3(places.map(([a, b]) => locate(a, b).setY(0)), false, 'catmullrom', 0.5), long = c.getLength(), d = new T.Vector3(); c.arcLengthDivisions = 600; c.updateArcLengths()
  return { long, at(k: number, out = new T.Vector3()) { c.getPointAt(Math.min(1, Math.max(0, k)), out); let y = 0; for (const [a, b] of [[0, 0], [0.12, 0], [-0.12, 0], [0, 0.12], [0, -0.12]]) y += floor(out.x + a, out.z + b); return out.setY(Math.max(0.02, y / 5)) }, way(k: number) { c.getTangentAt(Math.min(1, Math.max(0, k)), d); return Math.atan2(-d.z, d.x) } }
}
export { TAU, dice }
