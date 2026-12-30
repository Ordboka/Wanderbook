// What the celebrations waiting in shows/ share: the name, a floor for it over the hills, and a clear view.
import * as T from 'three'
import { dice, lerp, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import type { Stagehand } from '@/engine/party'
import { V, away } from '@/engine/stagecraft'
import { OVAL } from './ground'

export const NAME = 'FINNMARK'
/** Clouds, gulls and the small plane go elsewhere: they would drift right through the show. So does whatever sails where `also` says. */
export function clear({ root }: Stagehand, also: (p: T.Vector3) => boolean = () => false) { for (const o of root.parent?.children ?? []) if (o !== root && o.userData.live && !o.userData.door) away(root, o, () => o.position.y > 1.2 || also(o.position)) }
/** How high the ground is, from a map that only answers to latitude and longitude. */
export function ground({ locate }: Stagehand) { const o = locate(69.6, 26), a = locate(70.6, 26).sub(o), b = locate(69.6, 27).sub(o); return (x: number, z: number) => locate(69.6 + (z - o.z) / a.z, 26 + (x - o.x) / b.x).y }
type Level = (x: number, z: number) => number
/** The highest the ground gets close by: the hills are drawn in big triangles, and would stick out otherwise. */
export const over = (floor: Level, up = 0.08, r = 0.35): Level => (x, z) => up + Math.max(floor(x, z), floor(x + r, z), floor(x - r, z), floor(x, z + r), floor(x, z - r))
/** A long oval laid over the hills, with a bank around it. `yaw` turns it as it does the name. It comes up out of the earth with `rise`. */
export function shelf(parent: T.Object3D, floor: Level, level: Level, { at, wide, deep, bank = 1, yaw = 0, colors, edge = colors, rough = 0.95 }: { at: P2; wide: number; deep: number; bank?: number; yaw?: number; colors: string[]; edge?: string[]; rough?: number }) {
  const N = 3.2, c = Math.cos((yaw * Math.PI) / 180), n = Math.sin((yaw * Math.PI) / 180), A = 120, IN = 26, OUT = 7
  const reach = (a: number) => (Math.abs(Math.cos(a) / (wide / 2)) ** N + Math.abs(Math.sin(a) / (deep / 2)) ** N) ** (-1 / N)
  const y: Level = (x, z) => { const dx = x - at[0], dz = z - at[1], u = dx * c - dz * n, v = dx * n + dz * c, d = Math.hypot(u, v) - reach(Math.atan2(v, u)), low = Math.max(0.02, floor(x, z)); return d <= 0 ? level(x, z) : d >= bank ? low : Math.max(low, lerp(level(x, z), low, ramp(d, 0, bank))) }
  const pos: number[] = [], col: number[] = [], tones = [colors, edge].map((s) => s.map((k) => new T.Color(k))), hue = new T.Color()
  const point = (i: number, j: number) => { const a = (j / A) * Math.PI * 2, r1 = reach(a), r = i <= IN ? (r1 * i) / IN : r1 + (bank * (i - IN)) / OUT, u = Math.cos(a) * r, v = Math.sin(a) * r; let x = at[0] + u * c + v * n, z = at[1] - u * n + v * c; const k = Math.min(1, (OVAL.r - 0.3) / Math.hypot(x, z / OVAL.squeeze)); x *= k; z *= k; return [x, i === IN + OUT ? floor(x, z) - 0.06 : y(x, z), z] }
  for (let i = 0; i < IN + OUT; i++) for (let j = 0; j < A; j++) { const q = [point(i, j), point(i, j + 1), point(i + 1, j), point(i + 1, j + 1)]; for (const tri of [[0, 1, 2], [1, 3, 2]]) { const t = tones[i < IN ? 0 : 1]; hue.copy(t[Math.floor(dice(i * 3 + tri[0], j) * t.length)]); for (const k of tri) { pos.push(...q[k]); hue.toArray(col, col.length) } } }
  const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals()
  const mesh = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: rough, side: T.DoubleSide })); mesh.receiveShadow = true; mesh.userData.keep = mesh.userData.ghost = true; mesh.frustumCulled = false; parent.add(mesh)
  return { mesh, y, rise(k: number) { mesh.visible = k > 0; mesh.position.y = -2.4 * (1 - k) } }
}
/** The turn that makes something facing +z look from `a` to `b`. */
export const towards = (a: T.Vector3, b: T.Vector3) => Math.atan2(b.x - a.x, b.z - a.z)
/** The point `k` of a throw from a to b, `high` over the straight line. */
export const toss = (a: T.Vector3, b: T.Vector3, k: number, high: number, out = V()) => { out.lerpVectors(a, b, k); out.y += 4 * high * k * (1 - k); return out }
