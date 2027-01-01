// Oslo streets from the 1890s: tenements wall to wall, shops below, and traffic that keeps right. St. Hanshaugen uses them too.
import * as T from 'three'
import { dice } from '@/engine/ease'
import type { Kit, P2, Paint } from '@/engine/kit'
import * as vehicles from '@/locations/norway/vehicles'

const plaster = ['#e2a63c', '#d9795a', '#f0d6a2', '#7fa99b', '#c8553d', '#e9b7a4', '#86a5bf', '#f3e6cc', '#b9c08a'], tiles = ['#8a4a3a', '#5f5560', '#a3563f', '#64707a'], awnings = ['#c8372d', '#2f6b5a', '#24508a', '#e2a63c']
const coats = ['#d8573c', '#3b7ea1', '#e9b23b', '#8a5a9e', '#5b9a63', '#e58fa8', '#2f4f7a', '#f4efe2'], hairs = ['#6d4630', '#2b2024', '#e0b04a', '#a8562e', '#c9c3b5'], skins = ['#f0c09a', '#c98d62', '#8a5a3c', '#f4cfae']

export function streets(kit: Kit, root: T.Object3D, { rim, ground = () => 0, keep = [] }: { rim: number; ground?: (x: number, z: number) => number; /** Circles that stay free. */ keep?: (readonly [x: number, z: number, r: number])[] }) {
  // Flat panes: there are a lot of them, and nobody sees how thick they are.
  const flat = new T.PlaneGeometry(1, 1), roads: { v: T.Vector3; half: number; c: T.Curve<T.Vector3> }[] = [], placed: P2[] = []
  const windows = (g: T.Object3D, len: number, off: number, side: boolean, floors: number, each: number, from: number, i: number) => {
    const n = Math.max(1, Math.round(len / 0.33)), out = Math.sign(off), turn = side ? (out * Math.PI) / 2 : out < 0 ? Math.PI : 0
    const pane = (c: Paint, w: number, h: number, u: number, y: number, lift: number) => { const m = kit.mesh(g, flat, c, side ? off + out * lift : u, y, side ? u : off + out * lift); m.scale.set(w, h, 1); m.rotation.y = turn }
    for (let f = from; f < floors; f++) for (let k = 0; k < n; k++) { const u = ((k + 0.5) / n - 0.5) * len, y = f * each + each * 0.52; pane('#fff6e6', 0.18, each * 0.6, u, y, 0.012); pane(dice(k + i, f * 3 + off) < 0.6 ? kit.window : kit.windowOff, 0.125, each * 0.48, u, y, 0.022) }
  }
  /** Somebody who only stands or sits about: one simple figure, melted into the scenery. Faces +z. */
  const folk = (p: T.Object3D, x: number, y: number, z: number, i: number, turn = 0, sit = false) => {
    const g = kit.group(p, x, y - (sit ? 0.11 : 0), z), coat = coats[i % 8]; g.rotation.y = turn
    for (const s of [-1, 1]) { if (sit) kit.box(g, '#3a4660', 0.06, 0.06, 0.2, s * 0.045, 0.12, 0.1); else kit.box(g, '#3a4660', 0.06, 0.18, 0.07, s * 0.045); kit.rod(g, coat, [s * 0.08, 0.33, 0], [s * 0.12, 0.2, 0.05], 0.026) }
    kit.disk(g, coat, 0.1, 0.22, 0, 0.14, 0, 0.065, 8); kit.ball(g, skins[(i * 3) % 4], 0.08, 0, 0.43, 0); kit.ball(g, hairs[(i * 7) % 5], 0.084, 0, 0.455, -0.02, 0.07)
    return g
  }
  /** A tenement, `w` wide, front towards +z. `shop` puts a window, an awning and now and then a café table below. */
  const tenement = (x: number, z: number, turn: number, w: number, i: number, shop: boolean, tall = 0) => {
    const y = ground(x, z), g = kit.group(root, x, y, z), c = plaster[(i * 4 + (i >> 3)) % 9], floors = tall || (dice(i, 7) > 0.45 ? 4 : 3), each = 0.36, h = floors * each, d = 0.84; g.rotation.y = turn
    if (y > 0.05) kit.box(g, '#a9a295', w, 0.6, d, 0, -0.6, 0)
    kit.box(g, c, w, h, d); kit.box(g, '#fff2da', w + 0.03, 0.05, d + 0.07, 0, h - 0.03, 0); kit.box(g, '#fff2da', w + 0.015, 0.03, d + 0.03, 0, each, 0)
    kit.cut(g, tiles[Math.floor(dice(i, 3) * 4)], [[-d / 2 - 0.05, 0], [d / 2 + 0.05, 0], [d * 0.3, 0.27], [0, 0.36], [-d * 0.3, 0.27]], w, 0, h, 0).rotation.y = Math.PI / 2
    windows(g, w, d / 2, false, floors, each, 1, i); windows(g, w, -d / 2, false, floors, each, 0, i + 5); for (const s of [-1, 1]) windows(g, d, (s * w) / 2, true, floors, each, 0, i + s)
    if (i % 3 === 0) { kit.cut(g, c, [[-0.2, 0], [0.2, 0], [0.2, 0.2], [0, 0.38], [-0.2, 0.2]], 0.3, 0, h, d / 2 - 0.12); kit.box(g, kit.window, 0.12, 0.14, 0.03, 0, h + 0.05, d / 2 + 0.03) }
    kit.box(g, '#8f5444', 0.12, 0.26, 0.12, w * 0.28, h + 0.2, -0.12)
    if (!shop) { windows(g, w, d / 2, false, 1, each, 0, i); kit.box(g, '#6a3f35', 0.15, 0.27, 0.05, w * 0.02, 0, d / 2); return g }
    const a = awnings[i % 4]; kit.box(g, '#3a3a44', w * 0.92, 0.31, 0.04, 0, 0, d / 2); for (const s of [-1, 1]) kit.box(g, kit.window, w * 0.28, 0.2, 0.05, s * w * 0.28, 0.06, d / 2 + 0.01); kit.box(g, a, 0.13, 0.27, 0.05, 0, 0, d / 2 + 0.015)
    for (let k = 0; k < 6; k++) kit.box(g, k % 2 ? '#fff6e6' : a, (w * 0.94) / 6, 0.025, 0.2, (k - 2.5) * ((w * 0.94) / 6), 0.31, d / 2 + 0.1).rotation.x = 0.35
    // Outside: crates of fruit, or a chair in the sun.
    if (i % 3 === 1) for (const s of [-1, 1]) { kit.box(g, '#a07c58', 0.26, 0.12, 0.14, s * w * 0.28, 0, d / 2 + 0.12); for (let k = 0; k < 6; k++) kit.ball(g, [['#ff9a2e', '#e23b4e'], ['#7fc04f', '#ffd24a']][(s + 1) / 2][k % 2], 0.045, s * w * 0.28 - 0.08 + 0.08 * (k % 3), 0.14, d / 2 + 0.09 + 0.07 * (k > 2 ? 1 : 0)) }
    if (i % 3 === 2) folk(g, w * 0.3, 0.05, d / 2 + 0.16, i, 0, true)
    return g
  }
  const line = (pts: P2[]) => { const c = new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, 0, z))); return { c, length: c.getLength() } }
  return {
    folk, tenement,
    /** Houses and trees stay off this road. Returns it for `row` and `ride`. */
    road(pts: P2[], width: number) { const r = { ...line(pts), width }; for (const v of r.c.getSpacedPoints(Math.ceil(r.length / 0.25))) roads.push({ v, half: width / 2, c: r.c }); return r },
    /** Wall to wall along one side (-1 or 1) of a road, between `from` and `to` (0–1), wherever there is room. */
    row(r: { c: T.CatmullRomCurve3; length: number; width: number }, side: number, { from = 0, to = 1, shops = 0.5, tall = 0, gap = 0.2 } = {}) {
      for (let s = from * r.length + 0.4; s < to * r.length - 0.4;) {
        const w = 0.92 + 0.3 * dice(s, side + r.length), u = Math.min(1, (s + w / 2) / r.length), v = r.c.getPointAt(u), d = r.c.getTangentAt(u), off = r.width / 2 + gap + 0.42, x = v.x - d.z * side * off, z = v.z + d.x * side * off
        const y = ground(x, z), level = [[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]].every(([a, b]) => Math.abs(ground(x + a, z + b) - y) < 0.12)
        const ok = level && Math.hypot(x, z) < rim - 0.75 && !roads.some((q) => Math.hypot(q.v.x - x, q.v.z - z) < q.half + 0.58) && !keep.some(([a, b, k]) => Math.hypot(a - x, b - z) < k + 0.5) && placed.every(([a, b]) => Math.hypot(a - x, b - z) > w / 2 + 0.42)
        if (!ok) { s += 0.2; continue }
        tenement(x, z, Math.atan2(d.z * side, -d.x * side), w, placed.length, dice(placed.length, 2) < shops, tall); placed.push([x, z]); s += w + 0.02
      }
    },
    /** The stretch nearest to `k` (0–1) where somebody can walk up and down beside a road without crossing another one or cutting the corner of a house. */
    stroll(r: { c: T.CatmullRomCurve3; length: number; width: number }, k: number, off: number, sides = [-1, 1]) {
      const free = (s: number) => { const v = r.c.getPointAt(s / r.length), d = r.c.getTangentAt(s / r.length), w = r.width / 2 + off; return sides.every((q) => !roads.some((o) => o.c !== r.c && Math.hypot(o.v.x - v.x + d.z * q * w, o.v.z - v.z - d.x * q * w) < o.half + 0.2) && !placed.some(([a, b]) => Math.hypot(a - v.x + d.z * q * w, b - v.z - d.x * q * w) < 0.47)) }
      for (let i = 0; i < 80; i++) for (const span of [3.2, 2.4, 1.6]) { const from = k * r.length - span / 2 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.2; if (from >= 0.6 && from + span <= r.length - 0.6 && Array.from({ length: 13 }, (_, j) => from + (j / 12) * span).every(free)) return { from, span } }
      const from = Math.max(0.6, k * r.length - 1.6); return { from, span: Math.min(3.2, r.length - from - 0.6) }
    },
    /** True where a tree would stand in a house, on a road or in something that must stay free. */
    taken: (x: number, z: number, room = 0.35) => Math.hypot(x, z) > rim - 0.45 || roads.some((q) => Math.hypot(q.v.x - x, q.v.z - z) < q.half + room) || keep.some(([a, b, k]) => Math.hypot(a - x, b - z) < k) || placed.some(([a, b]) => Math.hypot(a - x, b - z) < 0.85),
    /** Puts something that faces +x at `s` units along a road, `off` to its right. It shrinks away at both ends. */
    ride(o: T.Object3D, r: { c: T.CatmullRomCurve3; length: number }, s: number, off: number, back = false, size = 1, lift = 0.05) {
      const u = Math.min(1, Math.max(0, (back ? r.length - s : s) / r.length)), v = r.c.getPointAt(u), d = r.c.getTangentAt(u).multiplyScalar(back ? -1 : 1), edge = Math.min(s, r.length - s), x = v.x - d.z * off, z = v.z + d.x * off, y = ground(x, z)
      o.visible = edge > 0.05; o.position.set(x, y + lift, z); o.rotation.set(0, Math.atan2(-d.z, d.x), Math.atan2(ground(x + d.x * 0.3, z + d.z * 0.3) - ground(x - d.x * 0.3, z - d.z * 0.3), 0.6), 'YXZ'); o.scale.setScalar(size * Math.min(1, Math.max(0.01, edge * 1.6)))
    },
    bus(to: string) { return vehicles.bus(kit, kit.live(root), 'oslo', { len: 1, h: 0.36, w: 0.28, to }) },
    /** On a bicycle, heading for +x. */
    cyclist(i: number) { const g = kit.live(root); for (const x of [-0.13, 0.13]) kit.ring(g, '#2b2a33', 0.09, 0.012, x, 0.1, 0); kit.rod(g, coats[(i + 3) % 8], [-0.13, 0.1, 0], [0.08, 0.24, 0], 0.013); kit.rod(g, coats[(i + 3) % 8], [0.13, 0.1, 0], [0.09, 0.3, 0], 0.013); const p = folk(g, -0.04, 0.12, 0, i, Math.PI / 2); p.rotation.order = 'YXZ'; p.rotation.x = 0.25; return g },
  }
}
