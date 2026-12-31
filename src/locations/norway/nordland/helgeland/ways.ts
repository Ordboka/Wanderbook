// The railway and the one road: lines with a height, which follow the ground as it is drawn and cross the water on bridges.
import * as T from 'three'
import { lerp, part } from '@/engine/ease'
import type { Kit, P2 } from '@/engine/kit'
import { drawn } from './land'

const STEP = 0.12
export interface Way {
  len: number
  points: { x: number; y: number; z: number; dx: number; dz: number; open: boolean }[]
  curve: T.CatmullRomCurve3
  /** `far` units from the start of the line, facing +x. */
  at(far: number, into: T.Object3D): void
}
/** Never lower than the ground under any part of its width, and never steeper than `steep`. `rise` lifts it on purpose, over a bridge. */
export function way(line: P2[], half: number, { steep = 0.22, over = 0.03, rise = () => 0 }: { steep?: number; over?: number; rise?(x: number, z: number): number } = {}): Way {
  const curve = new T.CatmullRomCurve3(line.map(([x, z]) => new T.Vector3(x, 0, z))), len = curve.getLength(), n = Math.round(len / STEP), d = len / n
  const points = Array.from({ length: n + 1 }, (_, i) => {
    const v = curve.getPointAt(i / n), t = curve.getTangentAt(i / n), on = [-1, -0.5, 0, 0.5, 1].map((s) => drawn(v.x - t.z * half * s, v.z + t.x * half * s)), high = Math.max(...on)
    return { x: v.x, y: Math.max(high, 0.13) + over + rise(v.x, v.z), z: v.z, dx: t.x, dz: t.z, open: on.filter((y) => y < 0.02).length > 2 }
  })
  for (let i = 1; i <= n; i++) points[i].y = Math.max(points[i].y, points[i - 1].y - steep * d)
  for (let i = n - 1; i >= 0; i--) points[i].y = Math.max(points[i].y, points[i + 1].y - steep * d)
  // Round off the corners, upwards only.
  for (let k = 0; k < 10; k++) { const y = points.map((p) => p.y); points.forEach((p, i) => { if (i && i < n) p.y = Math.max(p.y, (y[i - 1] + y[i + 1]) / 2) }) }
  return {
    len, points, curve,
    at(far, into) {
      const q = part(far / len, 0, 1) * n, i = Math.min(n - 1, Math.floor(q)), k = q - i, a = points[i], b = points[i + 1], e = points[Math.max(0, i - 1)], f = points[Math.min(n, i + 2)]
      into.position.set(lerp(a.x, b.x, k), lerp(a.y, b.y, k), lerp(a.z, b.z, k))
      into.rotation.set(0, Math.atan2(-lerp(a.dz, b.dz, k), lerp(a.dx, b.dx, k)), Math.atan2(f.y - e.y, Math.hypot(f.x - e.x, f.z - e.z)), 'YXZ')
    },
  }
}
/** Draws one: a flat top from `a` to `b` across, with a bank down to the ground on both sides, or the edge of a bridge. */
export function strip(kit: Kit, p: T.Object3D, { points }: Way, a: number, b: number, up: number, top: string, { bank, deck = 0.07 }: { bank?: string; deck?: number } = {}) {
  const pos: number[] = [], col: number[] = [], t = new T.Color(top).toArray(), under = bank ? new T.Color(bank).toArray() : t
  const quad = (q: number[][], c: number[]) => { for (const k of [0, 1, 2, 1, 3, 2]) { pos.push(...q[k]); col.push(...c) } }
  const cross = points.map(({ x, y, z, dx, dz, open }) => {
    const on = (s: number, h: number) => [x - dz * s, h, z + dx * s], h = y + up, soil = !!bank && !open
    const foot = (s: number, out: number) => { if (!soil) return on(s, h - deck); const drop = Math.max(0, h - drawn(x - dz * (s + out * 0.1), z + dx * (s + out * 0.1))) + 0.04; return on(s + out * (0.02 + drop * 0.8), h - drop) }
    return { l: on(a, h), r: on(b, h), l2: foot(a, -1), r2: foot(b, 1), open }
  })
  for (let i = 0; i + 1 < cross.length; i++) {
    const m = cross[i], n = cross[i + 1], c = m.open || n.open ? t : under
    quad([m.l, m.r, n.l, n.r], t); quad([m.l2, m.l, n.l2, n.l], c); quad([m.r, m.r2, n.r, n.r2], c)
    if (m.open || n.open) quad([m.r2, m.l2, n.r2, n.l2], t)
  }
  return kit.mesh(p, kit.colored(pos, col), '#ffffff')
}
/** A single track on gravel, with a pillar here and there where it is a bridge. */
export function rails(kit: Kit, p: T.Object3D, w: Way) {
  strip(kit, p, w, -0.12, 0.12, 0, '#85796d', { bank: '#8f9270' })
  for (const s of [-1, 1]) strip(kit, p, w, s * 0.07 - 0.012, s * 0.07 + 0.012, 0.018, '#4b4640', { deck: 0.018 })
  w.points.forEach(({ x, y, z, open }, i) => { if (open && i % 4 === 0) kit.box(p, '#a7a29a', 0.12, y + 0.25, 0.12, x, -0.3, z) })
}
