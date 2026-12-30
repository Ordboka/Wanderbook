// What the celebrations of Västernorrland share: the name in two lines, room for it at sea, a corner with its own directions, and a clear view.
import type * as T from 'three'
import type { Kit } from '@/engine/kit'
import { dots, type Stroke } from '@/engine/letters'
import type { Stagehand } from '@/engine/party'
import { V, away, onLand } from '@/engine/stagecraft'
import { lerp } from '@/engine/ease'
import { doll, limb, type Dress } from '@/locations/norway/more-romsdal/parts'
import { ground } from './ground'

export const NAME = 'VÄSTER\nNORRLAND', YAW = 14, UP = V(0, 1, 0)
/** The name on the open sea, straight in front of whoever opens the map. */
export const atSea = (stage: Stagehand, wide = 9.7, at: [number, number] = [8.75, 9.4]) => onLand(stage, NAME, () => 0, { at, wide, yaw: YAW })
/** Two letters each, for seven who write at the same time. The dots of the Ä are left to somebody else. */
export const PAIRS = [[0, 1], [2, 3], [4, 5], [7, 8], [9, 10], [11, 12], [13, 14]] as const
export const letters = (strokes: Stroke[], from: number, to = from) => strokes.filter((s) => s.letter >= from && s.letter <= to && s.long > 0.1)
export const umlaut = (strokes: Stroke[]) => strokes.filter((s) => s.long < 0.1).map((s) => s.at(0.5))
/** Points of the strokes in the order they are written, each with how far the pen is then. */
export const along = (strokes: Stroke[], starts: number[], gap: number) => strokes.flatMap((s, i) => dots([s], gap).map((d, k, all) => ({ ...d, at: starts[i] + ((k + 0.5) / all.length) * s.long })))
/** Clouds and gulls stay away while the show is on, and so does whatever drives or sails in this rectangle. */
export function hush({ root }: Stagehand, x0: number, x1: number, z0: number, z1: number) {
  for (const o of root.parent?.children ?? []) if (o !== root && o.userData.live) away(root, o, () => { const { x, y, z } = o.position; return y > 5 || 'flap' in o || (x > x0 && x < x1 && z > z0 && z < z1) })
}
/** A piece of the map with its own directions: +x to the right and +z towards the audience. `out` says where something in it is on the map. */
export function plot({ kit, root }: Stagehand, at: T.Vector3, yaw = YAW) {
  const g = kit.live(root, at.x, at.y, at.z); g.rotation.y = (yaw * Math.PI) / 180; g.updateMatrixWorld(true); const own = g.matrixWorld.clone()
  const out = (x: number, y: number, z: number) => V(x, y, z).applyMatrix4(own)
  return { g, out, aim: (x: number, y: number, z: number) => out(x, y, z).toArray() as [number, number, number], into: (v: T.Vector3) => v.clone().applyMatrix4(own.clone().invert()) }
}
export function folk(kit: Kit, p: T.Object3D, coat: string, dress: Dress = {}, size = 0.8) { const g = doll(kit, p, coat, dress), arms = [-1, 1].map((s) => limb(kit, g, coat, s, 0.17, dress.skin)); g.scale.setScalar(size); return { g, arms } }
/** What to multiply a turn with, so that something goes the short way round. */
export const turnTo = (a: number, b: number, k: number) => a + ((((b - a + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) - Math.PI) * k
/** The pale land is rough. Whatever lies on it lies on the tops: `smooth` says how high that is, and `rough` what is really there. */
export function paved() {
  const land = ground(), rough = (x: number, z: number) => Math.max(0.05, land.floor(x, z)), memo = new Map<string, number>()
  const high = (i: number, j: number) => { const k = `${i},${j}`, x = i / 8, z = j / 8; let v = memo.get(k); if (v === undefined) { v = 0; for (let n = 0; n < 9; n++) v += Math.max(rough(x, z), rough(x + 0.45 * Math.cos(n * 0.7), z + 0.45 * Math.sin(n * 0.7))) / 9; v = Math.max(v, rough(x + 0.1, z), rough(x - 0.1, z), rough(x, z + 0.1), rough(x, z - 0.1)); memo.set(k, v) } return v }
  return { rough, smooth(x: number, z: number) { const i = Math.floor(x * 8), j = Math.floor(z * 8), a = x * 8 - i, b = z * 8 - j; return lerp(lerp(high(i, j), high(i + 1, j), a), lerp(high(i, j + 1), high(i + 1, j + 1), a), b) } }
}
export { V }
