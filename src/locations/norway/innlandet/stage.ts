// What the celebrations waiting in shows/ share: a clear view, the name on the real hills so that it can be read from one spot, the way down the big lake, and what stands on the ground.
import * as T from 'three'
import type { P2 } from '@/engine/kit'
import { eyeOf as eye, ink, seen, type Floor } from '@/engine/landscape'
import { spell } from '@/engine/letters'
import type { Shot, Stagehand } from '@/engine/party'
import { V, away, pace, pen } from '@/engine/stagecraft'
import { ground } from './ground'

export const NAME = 'INNLANDET'
/** The clouds and the cranes go elsewhere: they would drift right through the show. */
export function clear({ root }: Stagehand, /** Also the steamer that crosses the lake every day. */ steamer = false) { const y = ground().lakes[0].y + 0.02; for (const o of root.parent?.children ?? []) if (o !== root && o.userData.live) away(root, o, () => o.position.y > 5 || (steamer && Math.abs(o.position.y - y) < 1e-5)) }
/** The point `k` of a throw from a to b, `high` over the straight line. */
export const toss = (a: T.Vector3, b: T.Vector3, k: number, high: number, out = V()) => { out.lerpVectors(a, b, k); out.y += 4 * high * k * (1 - k); return out }

type P3 = [number, number, number]
/** A wide picture of the county: what it looks at, from which side (0 south, 90 east), how steep and how close. */
export interface Look { target: P3; side: number; pitch: number; near: number }
/** The opening view is turned 8 degrees, and shots count from there. */
export const shot = (at: number, { target, side, pitch, near }: Look): Shot => ({ at, target, pitch, near, turn: side + 8 })

/** The name on the land itself, over hills and valleys, drawn so that it is straight for whoever stands where `from` looks from. `put` is a spot on the ground for x, y in letters, and `glsl` gives a shader `k`: how far it is to the nearest stroke, and how far along the pen that is. */
export function written(stage: Stagehand, floor: Floor, from: Look, { at, wide, tall = 1.15, turns }: { at: P2; wide: number; tall?: number; /** When each stroke starts, along the pen. */ turns?: number[] }) {
  const name = spell(NAME, stage), size = wide / name.wide, a = (from.side * Math.PI) / 180, c = Math.cos(a), n = Math.sin(a), look = seen(floor, eye(from.target, from.pitch, from.near, from.side, 59)), line = pen(name.strokes, 0.12), page = ink(name.strokes, turns ?? line.starts, name.wide, 1), f = (v: number) => `(${v.toFixed(4)})`
  const flat = (x: number, y: number): P2 => { const u = x * size, v = -y * size * tall; return [at[0] + u * c + v * n, at[1] - u * n + v * c] }
  return {
    strokes: name.strokes, line, size, wide: name.wide, page: { value: page.map }, flat, put: (x: number, y: number, z = 0, out = V()) => { look(...flat(x, y), out); out.y += z * size; return out },
    glsl: `vec2 f=${look.glsl}-vec2(${f(at[0])},${f(at[1])}),l=vec2(f.x*${f(c)}-f.y*${f(n)},-(f.x*${f(n)}+f.y*${f(c)})/${f(tall)})/${f(size)},p=${page.uv('l.x', 'l.y')};vec4 k=p.x>0.&&p.x<1.&&p.y>0.&&p.y<1.?texture2D(page,p):vec4(9.,0.,0.,0.);`,
  }
}
/** When a pen that starts at `from` and is done at `to` comes to a spot. */
export function timing(long: number, from: number, to: number) { const far = (t: number) => pace(t, from, to, 0.06) * long; return { far, when(d: number) { let a = from, b = to; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; if (far(m) < d) a = m; else b = m } return (a + b) / 2 } } }

/** How high whatever stands there reaches: the ground, or the trees and roofs on it. */
export function tops({ root }: Stagehand, floor: Floor): Floor {
  const S = 0.14, high = new Map<number, number>(), key = (i: number, j: number) => i * 4096 + j
  for (const o of root.parent?.children ?? []) if (o instanceof T.Mesh && !(o instanceof T.InstancedMesh) && o.geometry.attributes.color) { const p = o.geometry.attributes.position; for (let v = 0; v < p.count; v++) { const k = key(Math.floor(p.getX(v) / S), Math.floor(p.getZ(v) / S)), y = p.getY(v); if (y > (high.get(k) ?? 0)) high.set(k, y) } }
  return (x, z) => { const i = Math.floor(x / S), j = Math.floor(z / S), y = floor(x, z); let top = y; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) top = Math.max(top, high.get(key(i + a, j + b)) ?? 0); return Math.min(top, y + 0.55) }
}
/** Open ground near a spot, for people to stand on: level, dry, and without trees, houses, rails or water. */
export function glade(x: number, z: number, r: number, top: Floor, taken: P2[] = []): P2 {
  const { floor, dry, clear: free, own } = ground()
  for (let i = 0; i < 1600; i++) { const d = 0.09 * Math.sqrt(i), u = x + d * Math.cos(i * 2.4), v = z + d * Math.sin(i * 2.4), y = floor(u, v); if (!own(u, v) || !dry(u, v, r + 0.1) || free(u, v) < r + 0.05 || taken.some(([a, b]) => Math.hypot(a - u, b - v) < 2 * r)) continue; if ([0, 1, 2, 3, 4, 5, 6, 7, 8].every((k) => { const q = k ? r : 0, a = u + q * Math.cos(k * 0.785), b = v + q * Math.sin(k * 0.785); return Math.abs(floor(a, b) - y) < 0.22 * r + 0.06 && top(a, b) - floor(a, b) < 0.12 })) return [u, v] }
  return [x, z]
}
