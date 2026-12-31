// What the map of Agder is made with: small people, sheep and boats, and things that follow the ground.
import * as T from 'three'
import { TAU, dice, lerp } from '@/engine/ease'
import type { Kit, P2, Paint } from '@/engine/kit'

export type Cue = [number, () => void]
export const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
export const size = (g: T.Object3D, k: number) => { g.visible = k > 0.01; g.scale.setScalar(Math.max(0.01, k)) }
/** A point on something, in the scene. */
export const spot = (g: T.Object3D, x = 0, y = 0, z = 0) => g.localToWorld(V(x, y, z))
export const curve = (pts: P2[], y = 0) => new T.CatmullRomCurve3(pts.map(([x, z]) => V(x, y, z)))
/** Puts something that faces +x on a curve, nose first. */
export const sail = (g: T.Object3D, c: T.Curve<T.Vector3>, k: number, back = false) => {
  const u = Math.min(1, Math.max(0, k)), d = c.getTangentAt(u)
  g.position.copy(c.getPointAt(u)); g.rotation.y = Math.atan2(-d.z, d.x) + (back ? Math.PI : 0)
}
/** While the boats of the celebration are out, everybody else stays in harbour. */
export const regatta: { root?: T.Object3D } = {}

type Dress = { trousers?: string; hair?: string; skin?: string; skirt?: string; hat?: string }
/** One still body, for crowds. Faces +z. */
export function doll(kit: Kit, p: T.Object3D, coat: Paint, { trousers = '#3a4660', hair = '#6d4630', skin = '#f0c09a', skirt, hat }: Dress = {}) {
  const g = kit.live(p)
  if (skirt) kit.lathe(g, skirt, [[0, 0], [0.13, 0], [0.09, 0.17], [0, 0.2]], 0, 0.02, 0, 10)
  else for (const s of [-1, 1]) kit.box(g, trousers, 0.065, 0.18, 0.08, s * 0.045, 0, 0)
  kit.lathe(g, coat, [[0, 0], [0.105, 0], [0.1, 0.09], [0.075, 0.19], [0, 0.22]], 0, 0.14, 0, 10)
  kit.ball(g, skin, 0.09, 0, 0.43, 0); kit.ball(g, hair, 0.093, 0, 0.455, -0.022, 0.078)
  for (const s of [-1, 1]) { kit.ball(g, '#241d2b', 0.012, s * 0.034, 0.435, 0.084); kit.rod(g, coat, [s * 0.08, 0.32, 0], [s * 0.115, 0.19, 0.03], 0.026) }
  if (hat) { kit.disk(g, hat, 0.15, 0.02, 0, 0.49, 0); kit.disk(g, hat, 0.085, 0.07, 0, 0.5, 0) }
  return g
}
/** A person who only has to stand there: all in one piece. */
export function statue(kit: Kit, ...a: Parameters<Kit['person']>) { const p = kit.person(...a); for (const o of [p.g, p.head, p.armL, p.armR, p.legL, p.legR]) o.userData.live = false; return p }

export const GRANITE = '#dcc4b2', WASHED = '#c9ae9c', TURF = '#9cc777', WHITE = '#fffdf6', TILE = '#c4573d'
/** A low, ice-polished rock with some heather on top. */
export function skerry(kit: Kit, p: T.Object3D, x: number, z: number, r: number, h = 0.25, green = 0.55, seed = 1) {
  const ring = (k: number, s: number): P2[] => Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * TAU, q = r * k * (0.86 + 0.26 * dice(i, seed + s)); return [x + Math.cos(a) * q, z + Math.sin(a) * q * 0.86] })
  kit.area(p, '#a99184', ring(1.08, 0), { y: -0.02, h: 0.07 })
  kit.area(p, WASHED, ring(1, 0), { h: h * 0.55 })
  kit.area(p, GRANITE, ring(0.86, 0), { h })
  if (green) kit.area(p, TURF, ring(green, 3), { h: h + 0.03 })
}
/** A three-master, sails set. Points along +x. */
export function ship(kit: Kit, p: T.Object3D, hull: string, canvas: string, len = 1.7, yard = 0.55, furled = false) {
  const g = kit.boat(p, 0, 0, { color: hull, len, cabin: '' })
  kit.box(g, '#e9d9a8', len * 0.7, 0.05, len * 0.345, -len * 0.14, len * 0.075, 0)
  kit.box(g, hull, len * 0.2, len * 0.1, len * 0.3, -len * 0.4, len * 0.1, 0)
  for (const [i, x] of [[0, -0.3], [1, 0], [2, 0.26]]) {
    const h = len * (i === 1 ? 0.95 : 0.8)
    kit.rod(g, '#7a5238', [x * len, 0.05, 0], [x * len, h, 0], 0.024)
    for (const k of furled ? [0.64, 0.77, 0.9] : [0.32, 0.58, 0.82]) { const s = kit.box(g, furled ? '#b99a6e' : canvas, 0.035, h * (furled ? 0.035 : 0.2), len * (0.42 - k * 0.24), x * len + 0.03, h * k - 0.04, 0); s.rotation.y = yard }
  }
  kit.rod(g, '#7a5238', [len * 0.45, 0.1, 0], [len * 0.7, len * 0.24, 0], 0.02)
  return g
}
/** The wooden motor boat of this coast: pointed at both ends, varnished, one slow engine in a box, and somebody at the tiller. Points along +x, `len` long. */
export function snekke(kit: Kit, p: T.Object3D, wood = '#b9783c', coat = '#d8573c', { len = 1.2, hair = '#6d4630', hat = '', flag = true, inside = '#e3b478' }: { len?: number; hair?: string; hat?: string; flag?: boolean; inside?: string } = {}) {
  const g = kit.live(p), b = kit.group(g); b.scale.setScalar(len)
  // Three rings of planks, wider upwards, rising to both ends.
  const N = 12, rim = (k: number, i: number, s: number): [number, number, number] => { const u = i / N * 2 - 1, w = Math.sqrt(Math.max(0, 1 - Math.abs(u) ** 2.3)); return [u * (0.4 + 0.1 * k), -0.05 + k * 0.17 + 0.075 * u * u * k, s * w * (0.06 + 0.12 * k)] }
  const pos: number[] = [], col: number[] = [], c = new T.Color(), quad = (a: number[], b2: number[], c2: number[], d: number[], tone: string, shade = 1) => { c.set(tone).multiplyScalar(shade); for (const v of [a, b2, c2, b2, d, c2]) { pos.push(...v); col.push(c.r, c.g, c.b) } }
  for (const s of [-1, 1]) for (let i = 0; i < N; i++) for (let j = 0; j < 3; j++) {
    const a = rim(j / 3, i, s), e = rim(j / 3, i + 1, s), f = rim((j + 1) / 3, i, s), h = rim((j + 1) / 3, i + 1, s), shade = 0.86 + 0.1 * j
    s > 0 ? quad(a, e, f, h, wood, shade) : quad(e, a, h, f, wood, shade)
    if (j === 2) { const m = ([x, y, z]: number[]) => [x * 0.94, y - 0.005, z * 0.84]; s > 0 ? quad(m(h), m(f), m(e), m(a), inside, 0.9) : quad(m(f), m(h), m(a), m(e), inside, 0.9); s > 0 ? quad(f, h, m(f), m(h), '#fff3dc') : quad(h, f, m(h), m(f), '#fff3dc') }
  }
  for (let i = 0; i < N; i++) { const a = rim(0.35, i, -1), e = rim(0.35, i + 1, -1), f = rim(0.35, i, 1), h = rim(0.35, i + 1, 1); quad(f, h, a, e, inside) }
  kit.mesh(b, kit.colored(pos, col), '#ffffff')
  kit.box(b, '#8a5a34', 0.2, 0.1, 0.13, 0.02, 0.02, 0); kit.box(b, '#a8703f', 0.22, 0.015, 0.15, 0.02, 0.12, 0) // the box with the engine
  kit.box(b, '#a8703f', 0.07, 0.02, 0.27, -0.24, 0.1, 0); kit.box(b, '#a8703f', 0.07, 0.02, 0.25, 0.25, 0.1, 0)
  kit.rod(b, '#8a5a34', [-0.47, 0.2, 0], [-0.3, 0.2, 0.03], 0.01)
  if (flag) { kit.rod(b, '#f2efe8', [-0.47, 0.16, 0], [-0.56, 0.42, 0], 0.01); const f = kit.group(b, -0.63, 0.3, 0); kit.box(f, '#ba1f33', 0.15, 0.1, 0.01); kit.box(f, '#ffffff', 0.15, 0.03, 0.013, 0, 0.035, 0); kit.box(f, '#ffffff', 0.03, 0.1, 0.013, 0.025, 0, 0); kit.box(f, '#1d3a72', 0.15, 0.014, 0.016, 0, 0.043, 0); kit.box(f, '#1d3a72', 0.014, 0.1, 0.016, 0.025, 0, 0) }
  const man = doll(kit, b, coat, { hair, hat: hat || undefined }); man.position.set(-0.24, 0.06, 0); man.rotation.y = Math.PI / 2; man.scale.setScalar(0.62)
  const puff = kit.live(b, 0.02, 0.2, 0.08); kit.ball(puff, '#eef2f4', 0.035); size(puff, 0)
  return { g, man, /** One puff of blue smoke per stroke of the engine. `k` counts strokes. */ smoke(k: number, much = 1) { const f = k - Math.floor(k); size(puff, much * (0.5 + 2 * f) * (1 - f)); puff.position.set(0.02 - 0.12 * f, 0.2 + 0.22 * f, 0.08) } }
}
/** Faces +x. */
export function sheep(kit: Kit, p: T.Object3D, wool = '#f7f3e8', face = '#4b433f') {
  const g = kit.live(p)
  kit.ball(g, wool, 0.17, 0, 0.2, 0, 0.13, 0.12); kit.ball(g, wool, 0.1, -0.08, 0.24, 0.02); kit.ball(g, wool, 0.1, 0.07, 0.25, -0.02)
  kit.ball(g, face, 0.075, 0.2, 0.25, 0, 0.055, 0.05); kit.ball(g, wool, 0.05, 0.15, 0.31, 0)
  for (const s of [-1, 1]) { kit.ball(g, face, 0.03, 0.16, 0.28, s * 0.06, 0.012, 0.03); for (const x of [-0.08, 0.09]) kit.rod(g, face, [x, 0, s * 0.06], [x, 0.12, s * 0.06], 0.018) }
  return g
}

export type Ground = (x: number, z: number) => number
/** Something that runs along the ground: a road, a river, a railway. It is laid on the highest ground nearby, and smoothed, so that nothing sticks through. */
export function lay(pts: P2[], height: Ground, over = 0.03, calm = 3) {
  const flat = curve(pts), n = pts.length * 10, ps = Array.from({ length: n + 1 }, (_, i) => flat.getPointAt(i / n)), dig = ps.map((p) => Math.max(0, height(p.x, p.z), ...[0, 1, 2, 3, 4, 5, 6, 7].map((k) => height(p.x + 0.13 * Math.cos(k * 0.785), p.z + 0.13 * Math.sin(k * 0.785)))))
  const ys = dig.map((_, i) => { let a = 0, w = 0; for (let k = -calm; k <= calm; k++) { const j = i + k; if (j >= 0 && j <= n) { a += dig[j]; w++ } } return Math.max(a / w, dig[i]) + over })
  const at = (u: number, out = V(0, 0, 0)) => { const k = Math.min(n - 0.001, Math.max(0, u * n)), i = Math.floor(k); return out.lerpVectors(ps[i], ps[i + 1], k - i).setY(lerp(ys[i], ys[i + 1], k - i)) }
  return {
    at, long: flat.getLength(),
    /** `tip`: how much of the width is left at both ends, for a lake that grows out of its river. */
    ribbon(kit: Kit, p: T.Object3D, color: Paint, width: number, lift = 0, tip = 1) {
      const m = kit.path(p, color, pts, width, { y: 0 }), a = m.geometry.attributes.position
      for (let i = 0; i <= n; i++) { a.setY(i * 2, ys[i] + lift); a.setY(i * 2 + 1, ys[i] + lift) }
      if (tip < 1) for (let i = 0; i <= n; i++) { const k = lerp(tip, 1, Math.sin((i / n) * Math.PI) ** 0.6), l = i * 2, r = l + 1, x = (a.getX(l) + a.getX(r)) / 2, z = (a.getZ(l) + a.getZ(r)) / 2; for (const v of [l, r]) { a.setX(v, x + (a.getX(v) - x) * k); a.setZ(v, z + (a.getZ(v) - z) * k) } }
      m.geometry.computeVertexNormals(); return m
    },
    /** Puts something that faces +x on it, also uphill. */
    drive(g: T.Object3D, u: number, back = false) { const a = at(u - 0.004), b = at(u + 0.004), s = back ? -1 : 1; at(u, g.position); g.rotation.set(0, Math.atan2(-(b.z - a.z) * s, (b.x - a.x) * s), Math.atan2((b.y - a.y) * s, Math.hypot(b.x - a.x, b.z - a.z)), 'YXZ') },
  }
}
