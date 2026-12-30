// What the celebrations waiting in shows/ share: the name, level ground for it on the pale hills, and a clear view.
import * as T from 'three'
import { dice, lerp, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import type { Stagehand } from '@/engine/party'
import { V, away } from '@/engine/stagecraft'
import { RIM, ground } from './ground'

export const NAME = 'INNLANDET'
/** The clouds and the cranes go elsewhere: they would drift right through the show. */
export function clear({ root }: Stagehand) { for (const o of root.parent?.children ?? []) if (o !== root && o.userData.live) away(root, o, () => o.position.y > 5) }

export interface Shelf { mesh: T.Mesh; /** The ground here: on the shelf, on its bank, or beside it. */ y(x: number, z: number): number; /** The outline, `off` units further in. */ edge(off?: number, n?: number): P2[]; rise(k: number): void }
/** Level ground laid over the hills, a long oval with a bank around it. `yaw` says which way its long side goes, as for the name. It comes up out of the earth with `rise`. */
export function shelf(parent: T.Object3D, colors: string[], level: (x: number, z: number) => number, { at, wide, deep, bank = 1, yaw = 0 }: { at: P2; wide: number; deep: number; bank?: number; yaw?: number }): Shelf {
  const land = ground(), N = 3.4, c = Math.cos((yaw * Math.PI) / 180), n = Math.sin((yaw * Math.PI) / 180), A = 110, IN = 14, OUT = 6
  const reach = (a: number) => (Math.abs(Math.cos(a) / (wide / 2)) ** N + Math.abs(Math.sin(a) / (deep / 2)) ** N) ** (-1 / N), out = (a: number, r: number): P2 => { const u = Math.cos(a) * r, v = Math.sin(a) * r; return [at[0] + u * c + v * n, at[1] - u * n + v * c] }
  const y = (x: number, z: number) => { const dx = x - at[0], dz = z - at[1], u = dx * c - dz * n, v = dx * n + dz * c, d = Math.hypot(u, v) - reach(Math.atan2(v, u)), low = Math.max(0.04, land.floor(x, z)); return d <= 0 ? level(x, z) : d >= bank ? low : Math.max(low, lerp(level(x, z), low - 0.04, ramp(d, 0, bank))) }
  const pos: number[] = [], col: number[] = [], tones = colors.map((k) => new T.Color(k)), hue = new T.Color(), point = (i: number, j: number) => { const a = (j / A) * Math.PI * 2, r1 = reach(a), r = i <= IN ? (r1 * i) / IN : r1 + (bank * (i - IN)) / OUT; let [x, z] = out(a, r); const far = Math.hypot(x, z), k = Math.min(1, (RIM - 0.25) / far); x *= k; z *= k; return [x, i === IN + OUT ? land.floor(x, z) - 0.05 : y(x, z), z] }
  for (let i = 0; i < IN + OUT; i++) for (let j = 0; j < A; j++) { const q = [point(i, j), point(i, j + 1), point(i + 1, j), point(i + 1, j + 1)]; for (const tri of [[0, 1, 2], [1, 3, 2]]) { hue.copy(tones[Math.floor(dice(i * 3 + tri[0], j) * tones.length)]).multiplyScalar(0.96 + 0.08 * dice(j, i)); for (const k of tri) { pos.push(...q[k]); hue.toArray(col, col.length) } } }
  const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals()
  const mesh = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: T.DoubleSide })); mesh.receiveShadow = true; mesh.userData.keep = mesh.userData.ghost = true; mesh.frustumCulled = false; parent.add(mesh)
  return { mesh, y, edge: (off = 0, m = 72) => Array.from({ length: m }, (_, i) => { const a = (i / m) * Math.PI * 2; return out(a, reach(a) - off) }), rise(k) { mesh.position.y = -2.6 * (1 - k) } }
}
/** Which way something on the sheet goes, as a direction on the map. */
export const heading = (put: (x: number, y: number, z?: number, out?: T.Vector3) => T.Vector3, w: { x: number; y: number }) => put(w.x, w.y).sub(put(0, 0)).setY(0).normalize()
/** The point `k` of a throw from a to b, `high` over the straight line. */
export const toss = (a: T.Vector3, b: T.Vector3, k: number, high: number, out = V()) => { out.lerpVectors(a, b, k); out.y += 4 * high * k * (1 - k); return out }
