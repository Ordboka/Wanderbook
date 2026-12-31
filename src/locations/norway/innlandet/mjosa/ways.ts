// Roads and railways that lie on the ground as it is drawn, with banks and bridges where the ground is too low.
import * as T from 'three'
import { lerp, part } from '@/engine/ease'
import type { Kit, P2 } from '@/engine/kit'
import { curve, land } from './region'

const STEP = 0.12
export interface Way {
  len: number
  /** Somewhere on it: 0 is the start of the line, 1 the end. */
  at(u: number, into: T.Object3D, back?: boolean): void
  points: { x: number; y: number; z: number; dx: number; dz: number; open: boolean }[]
  curve: T.CatmullRomCurve3
}
/**
 * A line with a height. It is never lower than the ground under any part of its width, nor than `need` says, and never steeper than `steep`.
 * `open` says where it stands on a bridge.
 */
export function way(line: P2[], half: number, { need = () => -9, open = () => false, steep = 0.2, over = 0.03 }: { need?(x: number, z: number): number; open?(x: number, z: number): boolean; steep?: number; over?: number } = {}): Way {
  const c = curve(line), len = c.getLength(), n = Math.round(len / STEP), d = len / n
  const points = Array.from({ length: n + 1 }, (_, i) => { const v = c.getPointAt(i / n), t = c.getTangentAt(i / n); let y = need(v.x, v.z); for (const s of [-1, -0.5, 0, 0.5, 1]) y = Math.max(y, land(v.x - t.z * half * s, v.z + t.x * half * s) + over); return { x: v.x, y, z: v.z, dx: t.x, dz: t.z, open: open(v.x, v.z) } })
  for (let i = 1; i <= n; i++) points[i].y = Math.max(points[i].y, points[i - 1].y - steep * d)
  for (let i = n - 1; i >= 0; i--) points[i].y = Math.max(points[i].y, points[i + 1].y - steep * d)
  // Round off the corners, upwards only.
  for (let k = 0; k < 12; k++) { const y = points.map((p) => p.y); points.forEach((p, i) => { if (i && i < n) p.y = Math.max(p.y, (y[i - 1] + y[i + 1]) / 2) }) }
  return {
    len, points, curve: c,
    at(u, into, back = false) {
      const q = part(u, 0, 1) * n, i = Math.min(n - 1, Math.floor(q)), k = q - i, a = points[i], b = points[i + 1], s = back ? -1 : 1
      into.position.set(lerp(a.x, b.x, k), lerp(a.y, b.y, k), lerp(a.z, b.z, k))
      const e = points[Math.max(0, i - 2)], f = points[Math.min(n, i + 3)]
      into.rotation.set(-Math.atan2((f.y - e.y) * s, Math.hypot(f.x - e.x, f.z - e.z)), Math.atan2(lerp(a.dx, b.dx, k) * s, lerp(a.dz, b.dz, k) * s), 0, 'YXZ') // faces +z
    },
  }
}
/** Draws one: a flat top from `a` to `b` across, with a slope down to the ground on both sides, or the edge of a bridge. */
export function strip(kit: Kit, p: T.Object3D, { points }: Way, a: number, b: number, up: number, top: string, { bank, deck = 0.09, edge = deck }: { bank?: string; deck?: number; edge?: number } = {}) {
  const pos: number[] = [], col: number[] = [], t = new T.Color(top).toArray(), under = bank ? new T.Color(bank).toArray() : t
  const quad = (q: number[][], c: number[]) => { for (const k of [0, 1, 2, 1, 3, 2]) { pos.push(...q[k]); col.push(...c) } }
  const cross = points.map(({ x, y, z, dx, dz, open }) => {
    const on = (s: number, h: number) => [x - dz * s, h, z + dx * s], h = y + up, foot = (s: number, out: number) => { if (open || !bank) return on(s, h - deck); const drop = Math.max(0, h - 0.05 - land(x - dz * (s + out * 0.1), z + dx * (s + out * 0.1))); const w = s + out * (0.02 + 0.45 * drop); return on(w, Math.min(h - 0.05, land(x - dz * w, z + dx * w) - 0.04)) }
    return { l: on(a, h), r: on(b, h), l1: on(a, h - (bank && !open ? 0.05 : edge)), r1: on(b, h - (bank && !open ? 0.05 : edge)), l2: foot(a, -1), r2: foot(b, 1), open }
  })
  for (let i = 0; i + 1 < cross.length; i++) {
    const m = cross[i], n = cross[i + 1]
    quad([m.l, m.r, n.l, n.r], t); quad([m.l1, m.l, n.l1, n.l], t); quad([m.r, m.r1, n.r, n.r1], t)
    if (bank && m.open === n.open) { if (m.open) quad([m.r1, m.l1, n.r1, n.l1], t); else { quad([m.l2, m.l1, n.l2, n.l1], under); quad([m.r1, m.r2, n.r1, n.r2], under) } }
    if (bank && m.open !== n.open) { const o = m.open ? n : m, q = [o.l1, o.r1, o.l2, o.r2]; quad(m.open ? q : [q[1], q[0], q[3], q[2]], under) } // the end of the bank, where the bridge begins
  }
  for (const [e, s] of [[cross[0], 1], [cross.at(-1)!, 0]] as const) quad(s ? [e.r, e.l, e.r1, e.l1] : [e.l, e.r, e.l1, e.r1], t)
  return kit.mesh(p, kit.colored(pos, col), '#ffffff')
}
/** A railway: a bed of gravel and two rails. */
export function rails(kit: Kit, p: T.Object3D, w: Way) {
  strip(kit, p, w, -0.15, 0.15, 0, '#8f8a86', { bank: '#ccd8e1' })
  for (const s of [-1, 1]) strip(kit, p, w, s * 0.09 - 0.0125, s * 0.09 + 0.0125, 0.03, '#4b5260', { deck: 0.03 })
  kit.group(p).userData.way = { curve: w.curve, width: 0.3 }
}
