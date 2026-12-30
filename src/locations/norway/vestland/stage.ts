// What the celebrations in shows/ share: a clear sea in front of the county, the name in one line or two, and rock to put it on.
import * as T from 'three'
import { dice, lerp } from '@/engine/ease'
import type { Kit } from '@/engine/kit'
import type { Shot, Stagehand } from '@/engine/party'
import { away } from '@/engine/stagecraft'

/** A phone opens this map with north up and is too narrow for the name in one line. */
export const isTall = () => typeof innerWidth !== 'undefined' && innerWidth / innerHeight < 0.8
export const spelt = (tall: boolean) => (tall ? 'VEST\nLAND' : 'VESTLAND')
/** Every show is seen from the sea. On a phone the opening view is a quarter turn away from there. `high` is `near` on a phone. */
export const seen = (tall: boolean, shots: (Shot & { high?: number })[]): Shot[] => shots.map(({ high, ...s }) => (tall ? { ...s, turn: (s.turn ?? 0) - 90, near: high ?? s.near } : s))
/** The islands outside the coast, the big ship, the clouds and the gulls make room. */
export function clear(stage: Stagehand, ...ids: string[]) {
  for (const id of ids) away(stage.root, stage.target(id))
  // The ship gets its size and its place later, on the first round.
  for (const o of [...(stage.root.parent?.children ?? [])]) if (o !== stage.root && o.userData.live) { if (o.position.y > 2.9) away(stage.root, o); else if (!o.position.lengthSq()) away(stage.root, o, () => o.scale.x === 0.62) }
}
export const ISLANDS = ['kinn', 'swords', 'telavag']

/** A piece of land of its own, triangle by triangle, as the rest of the map. */
export function rise(kit: Kit, p: T.Object3D, { x: [x0, x1], z: [z0, z1], cell = 0.24, height, color }: { x: [number, number]; z: [number, number]; cell?: number; height: (x: number, z: number) => number; color: (y: number, steep: number, x: number, z: number, i: number) => string }) {
  const nx = Math.ceil((x1 - x0) / cell), nz = Math.ceil((z1 - z0) / cell), pos: number[] = [], col: number[] = [], c = new T.Color()
  const at = Array.from({ length: (nx + 1) * (nz + 1) }, (_, k) => { const x = x0 + (k % (nx + 1)) * cell, z = z0 + Math.floor(k / (nx + 1)) * cell; return [x, height(x, z), z] })
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const k = j * (nx + 1) + i
    for (const f of (i + j) % 2 ? [[k, k + nx + 1, k + 1], [k + 1, k + nx + 1, k + nx + 2]] : [[k, k + nx + 1, k + nx + 2], [k, k + nx + 2, k + 1]]) {
      const v = f.map((n) => at[n]), ys = v.map((q) => q[1]); if (Math.max(...ys) < -0.1) continue
      c.set(color((ys[0] + ys[1] + ys[2]) / 3, (Math.max(...ys) - Math.min(...ys)) / cell, v[0][0], v[0][2], k * 2 + f[1])); for (const q of v) { pos.push(...q); col.push(c.r, c.g, c.b) }
    }
  }
  const m = kit.mesh(p, kit.colored(pos, col), '#ffffff'); m.receiveShadow = true; return m
}
/** A row of mountain tops, 0 to 1, for the back of such a piece. */
export const tops = (x: number, seed = 0) => { const u = x * 0.62 + seed, i = Math.floor(u), f = u - i, a = 0.35 + 0.65 * dice(i, seed + 4), b = 0.35 + 0.65 * dice(i + 1, seed + 4), low = 0.12; return f < 0.5 ? lerp(a, low, f * 2) : lerp(low, b, f * 2 - 1) }
