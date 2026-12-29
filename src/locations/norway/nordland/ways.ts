// The Nordland line on the county map: a railway with a height of its own. It gets a level bed in the ground, and comes out of a hill at the border with Trøndelag.
import * as T from 'three'
import { lerp, part, ramp } from '@/engine/ease'
import type { Kit, P2, P3, Paint } from '@/engine/kit'

type Height = (x: number, z: number) => number
/** Along the valleys, in units from the middle of the map: Majavatn, Mosjøen, Mo i Rana, over Saltfjellet to Rognan, Fauske, and out to Bodø. */
const LINE: P2[] = [[22.85, -7.5], [22.1, -7.0], [21.32, -6.52], [20.71, -6.28], [20.01, -6.17], [19.39, -5.94], [18.79, -5.52], [18.15, -5.28], [17.49, -5.19], [16.83, -5.09], [16.17, -4.91], [15.56, -4.62], [15.06, -4.13], [14.51, -3.64], [13.95, -3.27], [13.33, -2.98], [12.73, -2.74], [11.99, -2.71], [11.24, -2.84], [10.63, -2.86], [9.99, -2.83], [9.32, -2.87], [8.6, -2.88], [7.99, -3.12], [7.57, -3.55], [7.04, -3.98], [6.42, -4.38], [5.82, -4.88], [5.3, -5.3], [4.93, -5.83], [4.45, -6.35], [3.8, -6.68], [3.18, -6.95], [2.53, -7.27], [1.89, -7.6], [1.26, -7.82], [0.56, -7.93], [-0.16, -7.76], [-0.88, -7.42], [-1.6, -7.2], [-2.27, -7.1], [-2.87, -6.85], [-3.43, -6.5], [-4, -6.19], [-4.57, -5.93], [-5.0, -5.5], [-5.2, -4.85], [-5.22, -4.1], [-5.02, -3.4], [-4.84, -2.85], [-4.7, -2.35]]
const STEP = 0.06, MOUTH: P2 = [21.05, -6.42]
export const HALF = 0.09

interface Point { x: number; y: number; z: number; dx: number; dz: number; /** How far inside the hill, below zero in the open air. */ deep: number }
export type Rail = ReturnType<typeof railway>

export function railway(ground: Height) {
  const c = new T.CatmullRomCurve3(LINE.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal'), long = c.getLength(), n = Math.round(long / STEP), d = long / n
  const pts: Point[] = Array.from({ length: n + 1 }, (_, i) => { const v = c.getPointAt(i / n), t = c.getTangentAt(i / n); return { x: v.x, y: Math.max(0.14, ground(v.x, v.z)), z: v.z, dx: t.x, dz: t.z, deep: -9 } })
  const near = (x: number, z: number) => { let best = 0, m = 1e9; pts.forEach((p, i) => { const q = (p.x - x) ** 2 + (p.z - z) ** 2; if (q < m) { m = q; best = i } }); return best }
  const gate = near(...MOUTH); pts.forEach((p, i) => { p.deep = (gate - i) * d; if (i < gate) p.y = pts[gate].y })
  // It rolls over the ground, but not over every bump.
  for (let k = 0; k < 5; k++) { const y = pts.map((p) => p.y), r = 16; pts.forEach((p, i) => { let sum = 0; for (let j = -r; j <= r; j++) sum += y[Math.min(n, Math.max(0, i + j))]; p.y = sum / (2 * r + 1) }) }
  const m = pts[gate], mouth = { x: m.x, y: m.y, z: m.z, dx: -m.dx, dz: -m.dz, d: gate * d }
  // Which piece is near is looked up in squares.
  const CELL = 0.5, REACH = 1, cells = new Map<number, Point[]>(), key = (x: number, z: number) => Math.floor(x / CELL) * 4096 + Math.floor(z / CELL), none: Point[] = []
  for (const p of pts) for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const k = key(p.x + i * CELL, p.z + j * CELL), l = cells.get(k); if (l) l.push(p); else cells.set(k, [p]) }
  /** The ground with the bed in it, and a hill over the tunnel. */
  function bed(y: number, x: number, z: number) {
    let best = REACH, at: Point | undefined; for (const p of cells.get(key(x, z)) ?? none) { const q = Math.hypot(p.x - x, p.z - z); if (p.deep < 0.1 && q < best) { best = q; at = p } }
    if (at) y = lerp(y, at.y, 1 - ramp(best - HALF, 0.17, 0.55))
    const a = (x - mouth.x) * mouth.dx + (z - mouth.z) * mouth.dz, b = Math.abs((x - mouth.x) * mouth.dz - (z - mouth.z) * mouth.dx)
    return a > 0.32 && a < 2 && b < 1.3 ? Math.max(y, lerp(y, mouth.y + 0.66, (1 - ramp(a, 0.95, 1.9)) * (1 - ramp(b, 0.32, 1.15)))) : y
  }
  /** Units to the edge of the line. */
  const free = (x: number, z: number) => { let q = REACH; for (const p of cells.get(key(x, z)) ?? none) if (p.deep < 0.7) q = Math.min(q, Math.hypot(p.x - x, p.z - z) - HALF); return q }
  const at = (s: number): Point => { const q = part(s, 0, long) * n, i = Math.min(n - 1, Math.floor(q)), k = q - i, a = pts[i], b = pts[i + 1]; return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: lerp(a.z, b.z, k), dx: lerp(a.dx, b.dx, k), dz: lerp(a.dz, b.dz, k), deep: lerp(a.deep, b.deep, k) } }
  return {
    pts, long, mouth, bed, free, at,
    /** Puts something that points along +x on the rails, `s` units from the start. Not to be seen inside the hill. */
    ride(o: T.Object3D, s: number) { const p = at(s), a = at(s - 0.14), b = at(s + 0.14), run = Math.hypot(b.x - a.x, b.z - a.z) || 1; o.position.set(p.x, p.y + 0.012, p.z); o.rotation.set(0, Math.atan2(a.z - b.z, b.x - a.x), Math.atan2(b.y - a.y, run), 'YXZ'); o.visible = p.deep < 0.36 },
    /** Lifts it where the ground, which is drawn in big triangles, would stick out of it. */
    settle(skin: Height) {
      for (const p of pts) { if (p.deep > -0.1) { p.y += 0.04; continue } let y = p.y; for (const s of [-1.1, -0.5, 0, 0.5, 1.1]) y = Math.max(y, skin(p.x - p.dz * HALF * s, p.z + p.dx * HALF * s)); p.y = y + 0.035 }
      for (let k = 0; k < 10; k++) { const y = pts.map((p) => p.y); pts.forEach((p, i) => { if (i && i < n) p.y = Math.max(p.y, (y[i - 1] + y[i + 1]) / 2) }) }
      mouth.y = pts[gate].y
    },
    draw(kit: Kit, root: T.Object3D) {
      const g = kit.group(root), on = (q: Point, s: number, y: number): P3 => [q.x - q.dz * s, y, q.z + q.dx * s]
      const ribbon = (a: number, b: number, up: number, foot: number, spread: number, paint: Paint) => {
        const pos: number[] = [], quad = (...q: P3[]) => { for (const k of [0, 1, 2, 1, 3, 2]) pos.push(...q[k]) }
        pts.forEach((p, i) => { const q = pts[i + 1]; if (!q || p.deep > 0.3) return; const t = p.y + up, u = q.y + up; quad(on(p, a, t), on(p, b, t), on(q, a, u), on(q, b, u)); quad(on(p, a - spread, t - foot), on(p, a, t), on(q, a - spread, u - foot), on(q, a, u)); quad(on(p, b, t), on(p, b + spread, t - foot), on(q, b, u), on(q, b + spread, u - foot)) })
        const m = new T.BufferGeometry(); m.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); m.computeVertexNormals(); kit.mesh(g, m, paint)
      }
      ribbon(-HALF, HALF, 0, 0.09, 0.05, '#8f867c'); for (const s of [-1, 1]) ribbon(s * 0.05 - 0.008, s * 0.05 + 0.008, 0.012, 0.012, 0, '#4d4850')
      // Bodø: the end of the line, a few metres before the sea.
      const e = pts[n], stop = kit.group(g, e.x, e.y, e.z); stop.rotation.y = Math.atan2(e.dx, e.dz); kit.box(stop, '#c8372d', 0.16, 0.05, 0.03, 0, 0.05, -0.03); for (const s of [-1, 1]) kit.box(stop, '#4d4850', 0.02, 0.1, 0.04, s * 0.055, 0, -0.02)
      const p = kit.group(g, mouth.x, mouth.y, mouth.z), a = 0.13, h = 0.27; p.rotation.y = Math.atan2(mouth.dx, mouth.dz) // +z is into the hill
      const arch = (r: number, top: number): P2[] => [[r, -0.12], [r, top - r * 0.6], ...Array.from({ length: 9 }, (_, i): P2 => { const q = (i / 8) * Math.PI; return [Math.cos(q) * r, top - r * 0.6 + Math.sin(q) * r * 0.6] }), [-r, top - r * 0.6], [-r, -0.12]]
      const out = arch(a + 0.07, h + 0.07), hole = arch(a, h)
      kit.cut(p, '#a9a49a', [...out, ...hole.slice().reverse()], 0.12, 0, 0, 0.02); kit.cut(p, '#8f8a80', out.map(([x, y]): P2 => [x * 0.96, y - 0.012]), 0.4, 0, 0, 0.28); kit.cut(p, '#17181d', hole, 0.02, 0, 0, 0.065)
    },
  }
}
