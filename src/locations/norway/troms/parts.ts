// What the pages in Troms share: craggy peaks, a humpback whale, salmon and herring, small trees that cost nothing.
import * as T from 'three'
import type { Kit, Paint } from '@/engine/kit'
import { TAU, dice, lerp } from '@/engine/ease'

/** A craggy peak with `n` sides. `tones` run from foot to top. `lean` pushes the summit sideways, in units. */
export function peak(kit: Kit, p: T.Object3D, x: number, z: number, r: number, h: number, seed = 1, { n = 7, tones = ['#7d8a62', '#737b84', '#f6f9fb'], lean = [0, 0], y = 0 }: { n?: number; tones?: string[]; lean?: [number, number]; y?: number } = {}) {
  const at = [[1, 0], [0.62, 0.4], [0.25, 0.76], [0, 1]], pos: number[] = [], col: number[] = [], c = new T.Color()
  const q = (i: number, j: number) => { const a = ((j % n) / n) * TAU + seed, k = i && i < 3 ? 0.78 + 0.44 * dice(i + seed, j % n) : 1; return [x + lean[0] * at[i][1] + Math.cos(a) * at[i][0] * r * k, y + at[i][1] * h, z + lean[1] * at[i][1] + Math.sin(a) * at[i][0] * r * k] }
  for (let i = 0; i < 3; i++) for (let j = 0; j < n; j++) for (const t of [[q(i, j), q(i + 1, j), q(i, j + 1)], [q(i, j + 1), q(i + 1, j), q(i + 1, j + 1)]]) {
    c.set(tones[Math.min(tones.length - 1, i)]).multiplyScalar(0.88 + 0.24 * dice(j + i * 3, seed + t[1][0])); for (const v of t) { pos.push(...v); col.push(c.r, c.g, c.b) }
  }
  return kit.mesh(p, kit.colored(pos, col), '#ffffff')
}

const crown = new T.IcosahedronGeometry(1, 0), stem = new T.CylinderGeometry(0.5, 1, 1, 4).translate(0, 0.5, 0)
/** A birch of 26 triangles, so that there can be a wood of them. */
export function birch(kit: Kit, p: T.Object3D, x: number, z: number, h: number, y: number, colors = ['#e8b23c', '#d9982c', '#c9b04a', '#e0c050']) {
  const s = kit.is('tree', kit.mesh(p, stem, '#efe9dc', x, y, z)); s.scale.set(h * 0.05, h * 0.5, h * 0.05)
  const c = kit.is('tree', kit.mesh(p, crown, colors[Math.floor(dice(x, z) * colors.length)], x, y + h * 0.68, z)); c.scale.set(h * 0.27, h * 0.38, h * 0.27); c.rotation.y = dice(z, x) * TAU
}

/** Half a tube around the x axis, from ring to ring: [x, radius up, radius sideways, height of the middle]. `from` and `to` in half turns: 0 is +z, 0.5 is up, 1.5 is down. */
function hide(kit: Kit, p: T.Object3D, rings: [number, number, number, number][], from: number, to: number, tone: (up: number, side: number, x: number) => string, seg = 18) {
  const pos: number[] = [], col: number[] = [], c = new T.Color(), v = (i: number, j: number) => { const [x, ry, rz, y] = rings[i], a = lerp(from, to, j / seg) * Math.PI; return [x, y + Math.sin(a) * ry, Math.cos(a) * rz] }
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < seg; j++) {
    c.set(tone(Math.sin(lerp(from, to, (j + 0.5) / seg) * Math.PI), j, (rings[i][0] + rings[i + 1][0]) / 2))
    for (const t of [[v(i, j), v(i, j + 1), v(i + 1, j)], [v(i, j + 1), v(i + 1, j + 1), v(i + 1, j)]]) for (const q of [...t, t[0], t[2], t[1]]) { pos.push(...q); col.push(c.r, c.g, c.b) }
  }
  return kit.mesh(p, kit.colored(pos, col), '#ffffff') // painted on both sides, so that the mouth has an inside
}
const DARK = '#33424f', BELLY = '#e9eef0'
/** A humpback, 1 long, that swims along +x with its back up. `jaw(k)` opens the mouth and fills the throat, `beat(k)` bends the tail, `wave(k)` lifts the flippers. */
export function humpback(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), skin = (up: number, side: number) => (up > -0.18 ? DARK : side % 2 ? BELLY : '#b9c6cc')
  hide(kit, g, [[0.2, 0.105, 0.115, 0], [0.1, 0.128, 0.128, -0.005], [-0.02, 0.13, 0.124, -0.005], [-0.14, 0.108, 0.1, 0.005], [-0.24, 0.078, 0.07, 0.015]], 0, 2, (up, side, x) => (x < -0.1 && up > -0.6 ? DARK : skin(up, side)), 28)
  // The head: a flat upper jaw with knobs, and a big lower jaw that opens like a bucket.
  const top = kit.live(g, 0.2, 0, 0), low = kit.live(g, 0.2, -0.01, 0)
  hide(kit, top, [[0, 0.105, 0.115, 0], [0.12, 0.075, 0.095, 0], [0.24, 0.045, 0.06, 0], [0.3, 0.004, 0.01, 0]], 0, 1, () => DARK, 14)
  hide(kit, top, [[0, 0.02, 0.114, 0], [0.12, 0.014, 0.094, 0], [0.24, 0.01, 0.059, 0], [0.3, 0.002, 0.01, 0]], 1, 2, () => '#8f6f6c', 8)
  hide(kit, low, [[0, 0.1, 0.116, 0.004], [0.12, 0.105, 0.108, 0.004], [0.24, 0.06, 0.07, 0.004], [0.31, 0.004, 0.012, 0.004]], 1, 2, (_, side) => (side % 2 ? BELLY : '#b9c6cc'), 16)
  hide(kit, low, [[0, 0.012, 0.11, 0.004], [0.12, 0.05, 0.1, 0.004], [0.24, 0.025, 0.062, 0.004], [0.31, 0.002, 0.01, 0.004]], 1, 2, () => '#c98a86', 8)
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) kit.ball(top, '#43525f', 0.009, 0.08 + i * 0.045, 0.082 - i * 0.011, s * (0.05 - i * 0.007))
  for (const s of [-1, 1]) { kit.ball(g, '#f4f7f8', 0.013, 0.185, 0.012, s * 0.113); kit.ball(g, '#14181d', 0.008, 0.192, 0.013, s * 0.122) }
  kit.ball(g, DARK, 0.04, -0.13, 0.112, 0, 0.022, 0.014)
  const fins = [-1, 1].map((s) => { const f = kit.live(g, 0.1, -0.05, s * 0.1); kit.ball(f, BELLY, 0.045, -0.03, 0, s * 0.15, 0.012, 0.16); kit.ball(f, DARK, 0.04, -0.034, 0.008, s * 0.14, 0.01, 0.14); return f })
  const tail = kit.live(g, -0.22, 0.013, 0), fluke = kit.live(tail, -0.27, 0.01, 0)
  hide(kit, tail, [[0.01, 0.082, 0.074, 0], [-0.12, 0.05, 0.036, 0.004], [-0.28, 0.022, 0.016, 0.01]], 0, 2, () => DARK, 14)
  const half: [number, number][] = [[0.03, 0], [0, 0.05], [-0.06, 0.13], [-0.13, 0.2], [-0.115, 0.13], [-0.1, 0.06], [-0.075, 0]]
  for (const s of [-1, 1]) for (const [y, c] of [[0, DARK], [-0.008, '#dfe6e9']] as const) { const m = kit.area(fluke, c, half.map(([a, b]) => [a, b * s] as [number, number]), { y, h: 0.009, soft: false }); (m.material as T.Material).side = T.FrontSide }
  return {
    g, top, low, tail, fluke, fins,
    jaw(k: number) { top.rotation.z = 0.42 * k; low.rotation.z = -0.5 * k; low.scale.set(1, 1 + 0.55 * k, 1 + 0.12 * k) },
    beat(k: number) { tail.rotation.z = 0.4 * k; fluke.rotation.z = 0.6 * k },
    wave(k: number) { fins.forEach((f, i) => (f.rotation.x = (i ? 1 : -1) * k)) },
  }
}

/** A salmon, 1 long. Swims along +x. `flick(k)` moves the tail. */
export function salmon(kit: Kit, p: T.Object3D, size = 1, color = '#8796a3') {
  const g = kit.live(p), tail = kit.live(g, -0.3, 0, 0)
  g.scale.setScalar(size)
  kit.ball(g, color, 0.42, 0.02, 0.02, 0, 0.13, 0.085); kit.ball(g, '#eef1f0', 0.38, 0.03, -0.035, 0, 0.1, 0.075); kit.ball(g, '#e58f7d', 0.2, 0.02, -0.01, 0, 0.09, 0.087)
  const fan = kit.cone(tail, color, 0.17, 0.24, -0.2, 0, 0, 4); fan.rotation.z = -Math.PI / 2; fan.scale.z = 0.25
  kit.cone(g, color, 0.08, 0.12, 0, 0.12, 0, 4).scale.z = 0.3
  for (const s of [-1, 1]) kit.ball(g, '#1d242c', 0.022, 0.33, 0.04, s * 0.055)
  return Object.assign(g, { flick(k: number) { tail.rotation.y = 0.5 * k } })
}

/** The shape of one herring, 1 long, along +x: two bright sides and a dark back. For crowds. */
export function herring() {
  const pts: [number, number, number][] = [[0.5, 0, 0], [0.05, 0.15, 0], [-0.32, 0.02, 0], [0.05, -0.16, 0], [0.1, 0, 0.07], [0.1, 0, -0.07], [-0.5, 0.15, 0], [-0.5, -0.15, 0]]
  const pos: number[] = [], col: number[] = [], back = new T.Color('#5d7f96'), side = new T.Color('#ffffff'), c = new T.Color()
  for (const [a, b, d, tone] of [[0, 1, 4, 0], [1, 2, 4, 0], [2, 3, 4, 1], [3, 0, 4, 1], [1, 0, 5, 0], [2, 1, 5, 0], [3, 2, 5, 1], [0, 3, 5, 1], [2, 6, 7, 1], [2, 7, 6, 1]]) { c.lerpColors(back, side, tone ? 1 : 0.55); for (const k of [a, b, d]) { pos.push(...pts[k]); col.push(c.r, c.g, c.b) } }
  const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals()
  return g
}

/** An animal on four legs, about 1 long, faces +x. For horses, goats, reindeer, cows and elk: the caller adds what makes it one. */
export function beast(kit: Kit, p: T.Object3D, coat: Paint, { leg = 0.36, thick = 0.16, neck = 0.3, legs = coat as Paint } = {}) {
  const g = kit.live(p), head = kit.live(g, 0.3, leg + 0.14, 0)
  kit.ball(g, coat, 0.36, 0, leg + 0.1, 0, thick, thick * 0.9)
  const nape: [number, number, number] = [0.16, neck, 0]; kit.rod(head, coat, [-0.04, -0.04, 0], nape, thick * 0.45); kit.ball(head, coat, 0.15, nape[0] + 0.09, neck + 0.02, 0, 0.075, 0.07)
  for (const s of [-1, 1]) { kit.cone(head, coat, 0.025, 0.09, nape[0], neck + 0.07, s * 0.045, 5); kit.ball(head, '#1d1a20', 0.013, nape[0] + 0.12, neck + 0.05, s * 0.06) }
  const feet = [[0.22, -1], [0.22, 1], [-0.24, -1], [-0.24, 1]].map(([x, s]) => { const l = kit.live(g, x, leg + 0.04, s * thick * 0.5); kit.rod(l, legs, [0, 0, 0], [0, -leg - 0.04, 0], 0.035); return l })
  return { g, head, /** Feed it something that grows as it moves. */ walk(k: number, amount = 0.6) { feet.forEach((l, i) => (l.rotation.z = Math.sin(k + (i % 3 ? Math.PI : 0)) * amount)) } }
}
