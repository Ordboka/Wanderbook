// The bigger models of Narvik: the ore ship, the trains, the bridge, Stetind, a sleeping queen and planes.
import * as T from 'three'
import { TAU, dice, lerp } from '@/engine/ease'
import type { Kit, P2, P3 } from '@/engine/kit'

/** A ribbon that climbs: roads and rails on a slope. */
export function ribbon(kit: Kit, p: T.Object3D, color: string, c: T.CatmullRomCurve3, width: number, lift = 0.02, side = 0) {
  const n = Math.round(c.getLength() * 7), pos: number[] = [], nor: number[] = [], ix: number[] = []
  for (let i = 0; i <= n; i++) {
    const v = c.getPointAt(i / n), d = c.getTangentAt(i / n), l = Math.hypot(d.x, d.z)
    for (const s of [-1, 1]) { const k = side + (s * width) / 2; pos.push(v.x - (d.z / l) * k, v.y + lift, v.z + (d.x / l) * k); nor.push(0, 1, 0) }
    if (i < n) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2) }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(ix)
  const m = kit.mesh(p, g, color); if (!side) m.userData.way = { curve: c, width }
  return m
}
/** Puts something that faces +x on a line, nose along it. `back` turns it round, `side` moves it off to the right. */
export function ride(o: T.Object3D, c: T.CatmullRomCurve3, u: number, { back = false, side = 0, lift = 0 } = {}) {
  const k = Math.min(1, Math.max(0, u)), v = c.getPointAt(k), d = c.getTangentAt(k), l = Math.hypot(d.x, d.z)
  o.position.set(v.x - (d.z / l) * side, v.y + lift, v.z + (d.x / l) * side)
  o.rotation.set(0, Math.atan2(-d.z, d.x) + (back ? Math.PI : 0), Math.atan2(d.y, l) * (back ? -1 : 1), 'YXZ')
}

/** A bulk carrier, 2.7 long. Faces +x. The holds are open towards the sky. */
export function oreShip(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), hull = (c: string, h: number, y: number, k = 1) => {
    const s = new T.Shape(([[-1.35, -0.19], [-1.2, -0.23], [1, -0.23], [1.38, 0], [1, 0.23], [-1.2, 0.23], [-1.35, 0.19]] as P2[]).map(([a, b]) => new T.Vector2(a * k, b * k)))
    kit.mesh(g, new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }).rotateX(-Math.PI / 2), c, 0, y, 0)
  }
  hull('#a83a2c', 0.26, -0.16); hull('#27364a', 0.2, 0.1); hull('#8a4a3c', 0.02, 0.3, 0.98)
  kit.box(g, '#f4f1e8', 0.26, 0.4, 0.4, -1.05, 0.32, 0); kit.box(g, kit.window, 0.27, 0.07, 0.38, -1.05, 0.6, 0); kit.box(g, '#f4f1e8', 0.12, 0.05, 0.56, -1, 0.68, 0)
  kit.box(g, '#d98a2b', 0.12, 0.26, 0.14, -1.24, 0.5, 0)
  const holds = [-0.68, -0.32, 0.04, 0.4, 0.76].map((x) => { kit.box(g, '#5f6a75', 0.29, 0.05, 0.3, x, 0.31, 0); kit.box(g, '#23272e', 0.24, 0.02, 0.25, x, 0.35, 0); const heap = kit.live(g, x, 0.36, 0); kit.cone(heap, '#5b4a48', 0.13, 0.13, 0, 0, 0, 7); return heap })
  return { g, holds }
}

/** One of the engines of the ore trains, dark blue and orange, 0.62 long, and a wagon, 0.34 long. Both face +x, and both have nothing that moves. */
export function engine(kit: Kit, p: T.Object3D, color = '#22345c') {
  const g = kit.live(p); g.userData.train = true
  kit.box(g, '#2b2d36', 0.56, 0.05, 0.15, 0, 0.02, 0); kit.box(g, color, 0.58, 0.17, 0.17, 0, 0.06, 0); kit.box(g, '#d9622b', 0.585, 0.055, 0.175, 0, 0.06, 0); kit.box(g, '#59616c', 0.5, 0.03, 0.13, 0, 0.23, 0)
  for (const s of [-1, 1]) { kit.box(g, '#1f2935', 0.02, 0.06, 0.13, s * 0.285, 0.15, 0); kit.box(g, kit.glow('#fff2b8', '#fff7dd'), 0.015, 0.03, 0.12, s * 0.295, 0.09, 0) }
  kit.rod(g, '#3b3f49', [-0.12, 0.25, 0], [0.02, 0.36, 0], 0.01); kit.box(g, '#3b3f49', 0.03, 0.012, 0.13, 0.02, 0.36, 0)
  return g
}
export function wagon(kit: Kit, p: T.Object3D, full = true) {
  const g = kit.live(p); g.userData.train = true
  kit.box(g, '#23262d', 0.3, 0.04, 0.13, 0, 0.02, 0); kit.box(g, '#454b57', 0.31, 0.13, 0.16, 0, 0.05, 0)
  if (full) { const o = kit.ball(g, '#5b4a48', 0.14, 0, 0.17, 0, 0.055, 0.07); o.name = 'ore' } else kit.box(g, '#15171c', 0.27, 0.01, 0.12, 0, 0.175, 0)
  return g
}

/** A suspension bridge from `a` to `b`, with its two A-shaped towers. Returns the way across. */
export function bridge(kit: Kit, root: T.Object3D, a: P3, b: P3) {
  const A = new T.Vector3(...a), B = new T.Vector3(...b), n = 14, deck = (k: number) => A.clone().lerp(B, k).setY(lerp(a[1], b[1], k) + 0.32 * Math.sin(k * Math.PI)), g = kit.group(root)
  const L = A.distanceTo(B), dir = B.clone().sub(A).setY(0).normalize(), side = new T.Vector3(-dir.z, 0, dir.x), H = 1.75, at = [0.17, 0.83]
  for (let i = 0; i < n; i++) { const u = deck(i / n), v = deck((i + 1) / n), m = kit.box(g, '#dfe3e6', 0.26, 0.045, u.distanceTo(v) + 0.015); m.position.copy(u).lerp(v, 0.5); m.lookAt(v); const r = kit.box(g, '#5e646e', 0.19, 0.012, u.distanceTo(v) + 0.015); r.position.copy(u).lerp(v, 0.5); r.position.y += 0.042; r.quaternion.copy(m.quaternion) }
  const P = (k: number, y: number, s: number): P3 => { const v = A.clone().lerp(B, k).addScaledVector(side, s); return [v.x, y, v.z] }
  for (const k of at) {
    for (const s of [-1, 1]) kit.rod(g, '#eef0ee', P(k, -0.05, s * 0.24), P(k, H, s * 0.1), 0.045)
    for (const y of [0.42, H - 0.06, 1.2]) kit.rod(g, '#eef0ee', P(k, y, -0.17), P(k, y, 0.17), 0.028)
    const q = P(k, H + 0.04, 0); kit.ball(g, kit.glow('#ff5a4a', '#c9483c'), 0.035, ...q); kit.halo(g, '#ff6a50', 0.7, ...q, { strength: 0.35 })
  }
  for (const s of [-0.13, 0.13]) {
    const cable: P3[] = Array.from({ length: 13 }, (_, i) => { const k = lerp(at[0], at[1], i / 12), w = (i / 6 - 1) ** 2; return P(k, lerp(deck(0.5).y + 0.13, H, w), s * (0.8 + 0.2 * w)) })
    kit.tube(g, '#c9ced3', cable, 0.014)
    kit.rod(g, '#c9ced3', P(at[0], H, s), P(-0.02, a[1] + 0.05, s), 0.013); kit.rod(g, '#c9ced3', P(at[1], H, s), P(1.02, b[1] + 0.05, s), 0.013)
    cable.forEach((p, i) => { if (i && i < 12) kit.rod(g, '#c9ced3', p, P(lerp(at[0], at[1], i / 12), deck(lerp(at[0], at[1], i / 12)).y, s), 0.007) })
  }
  for (let i = 1; i < 8; i++) { const v = deck(i / 8); kit.halo(g, '#ffd08a', 0.32, v.x, v.y + 0.14, v.z, { strength: 0.6 }) }
  return { deck, length: L }
}

/** Stetind: a smooth obelisk with a flat, tilted top. The lower summit stands beside it, on the end of a ridge. Heights are from its own foot. */
export const PEAK = 5.1, SHOULDER = { x: 0.62, z: 1.15, y: 3.7 }
export function stetind(kit: Kit, p: T.Object3D, plain = false) {
  const pos: number[] = [], col: number[] = [], c = new T.Color(), N = 7
  const tower = (x: number, z: number, rings: [number, number][], tilt: number, seed: number, turn: number) => {
    const at = (i: number, j: number): P3 => { const [r, y] = rings[i], a = ((j % N) / N) * TAU + turn, w = 1 + 0.3 * (dice(j % N, seed) - 0.5) + 0.26 * (dice(j % N, i + seed) - 0.5), edge = i && i < rings.length - 1 ? 0.34 * (dice(j % N, i * 3 + seed) - 0.5) : 0; return [x + Math.cos(a) * r * w, y + edge + (i === rings.length - 1 ? tilt * Math.cos(a + 0.8) : 0), z + Math.sin(a) * r * w] }
    const tri = (...q: P3[]) => { const y = (q[0][1] + q[1][1] + q[2][1]) / 3, d = dice(q[0][0] * 9, y * 7); c.set(y < 0.15 ? '#7fae59' : y < 0.75 && d > 0.3 ? '#8d9d66' : d > 0.6 ? '#9a9ea3' : d > 0.25 ? '#868b92' : '#747a83').multiplyScalar(0.92 + 0.06 * y / 2); for (const v of q) { pos.push(...v); col.push(c.r, c.g, c.b) } }
    for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < N; j++) { const a = at(i, j), b = at(i, j + 1), d = at(i + 1, j), e = at(i + 1, j + 1); tri(a, d, b); tri(b, d, e) }
    const last = rings.length - 1, mid: P3 = [x, rings[last][1], z]
    c.set('#f4f8fb'); for (let j = 0; j < N; j++) for (const v of [mid, at(last, j + 1), at(last, j)]) { pos.push(...v); col.push(0.93, 0.95, 0.97) }
  }
  tower(0, 0, [[1.9, -0.4], [1.3, 0.35], [0.96, 1.2], [0.78, 2.1], [0.64, 3], [0.52, 3.9], [0.44, 4.6], [0.33, PEAK]], 0.13, 3, 0.2)
  if (!plain) { tower(SHOULDER.x, SHOULDER.z, [[0.95, -0.4], [0.68, 0.9], [0.45, 2.2], [0.3, 3.1], [0.19, SHOULDER.y]], 0, 8, 0.5); tower(0.34, 0.62, [[0.9, 0], [0.5, 2], [0.26, 3.45]], 0, 5, 0.1) }
  return kit.mesh(p, kit.colored(pos, col), '#ffffff')
}

/** A piece of hillside over [x0, x1] by [z0, z1]: `y` is its height, and `paint` gives a colour. Nothing is drawn where it is at or below zero. */
function relief(kit: Kit, p: T.Object3D, [x0, x1, z0, z1]: number[], step: number, y: (x: number, z: number) => number, paint: (x: number, z: number, y: number) => string) {
  const nx = Math.round((x1 - x0) / step), nz = Math.round((z1 - z0) / step), pos: number[] = [], col: number[] = [], c = new T.Color()
  const at = (i: number, j: number): P3 => { const x = x0 + i * step + (dice(i, j) - 0.5) * step * 0.3, z = z0 + j * step + (dice(j, i) - 0.5) * step * 0.3, h = y(x, z); return [x, h > 0.06 ? h : -0.12, z] }
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const a = at(i, j), b = at(i, j + 1), d = at(i + 1, j), e = at(i + 1, j + 1)
    if (Math.max(a[1], b[1], d[1], e[1]) <= 0) continue
    for (const q of (i + j) % 2 ? [[a, b, d], [d, b, e]] : [[a, b, e], [a, e, d]]) {
      c.set(paint((q[0][0] + q[1][0] + q[2][0]) / 3, (q[0][2] + q[1][2] + q[2][2]) / 3, (q[0][1] + q[1][1] + q[2][1]) / 3)).multiplyScalar(0.95 + 0.08 * dice(i, j * 3))
      for (const v of q) { pos.push(...v); col.push(c.r, c.g, c.b) }
    }
  }
  return kit.mesh(p, kit.colored(pos, col), '#ffffff')
}
/** The Sleeping Queen, on her back along x with her head at +x: a stone face, dark hair spread out, folded arms and a gown of snow. */
export function sleeper(kit: Kit, head: T.Object3D, bust: T.Object3D, gown: T.Object3D) {
  const dome = (x: number, z: number, cx: number, cz: number, rx: number, rz: number, h: number) => h * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2 - ((z - cz) / rz) ** 2))
  const bump = (x: number, z: number, cx: number, cz: number, rx: number, rz: number, h: number) => h * Math.exp(-(((x - cx) / rx) ** 2) - ((z - cz) / rz) ** 2)
  const limb = (x: number, z: number, [ax, az]: P2, [bx, bz]: P2, r: number, h: number) => { const dx = bx - ax, dz = bz - az, k = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))), d = Math.hypot(x - ax - k * dx, z - az - k * dz) / r; return h * Math.sqrt(Math.max(0, 1 - d * d)) }
  // The head: 1 is the chin, 1.75 the hairline.
  const face = (x: number, z: number) => {
    // Flatter on top than a ball, so that there is room for a face.
    const skull = 0.74 * dome(x, z, 1.34, 0, 0.48, 0.41, 1) ** 0.6
    if (skull <= 0) return 0
    const nose = x > 1.17 && x < 1.47 ? 0.24 * (1 - (x - 1.17) / 0.34) * Math.exp(-((z / 0.065) ** 2)) : 0
    return skull + nose + bump(x, z, 0.94, 0, 0.055, 0.1, 0.1) + bump(x, z, 1.46, 0, 0.05, 0.26, 0.04) - bump(x, z, 1.35, 0.17, 0.06, 0.08, 0.05) - bump(x, z, 1.35, -0.17, 0.06, 0.08, 0.05)
  }
  const hair = (x: number, z: number) => Math.max(dome(x, z, 1.66, 0, 0.48, 0.54, 0.66), dome(x, z, 1.15, 0.45, 0.75, 0.24, 0.4), dome(x, z, 1.15, -0.45, 0.75, 0.24, 0.4)) + (dome(x, z, 1.4, 0, 1, 0.75, 1) > 0 ? 0.04 * Math.sin(Math.atan2(z, 1.3 - x) * 22) : 0)
  relief(kit, head, [0.4, 2.2, -0.75, 0.75], 0.036, (x, z) => { const f = face(x, z), h = hair(x, z); return Math.max(f, h > 0.06 ? h : 0, limb(x, z, [0.7, 0], [1.1, 0], 0.17, 0.5)) }, (x, z) => face(x, z) > hair(x, z) || (x < 1.05 && Math.abs(z) < 0.17) ? '#c9c6c1' : '#565b66')
  // Closed eyes with lashes, and brows.
  for (const s of [-1, 1]) {
    const line = (pts: P2[], r: number) => kit.tube(head, '#3a3d46', pts.map(([x, z]): P3 => [x, face(x, s * z) + 0.012, s * z]), r)
    line([[1.36, 0.09], [1.325, 0.13], [1.32, 0.19], [1.35, 0.25]], 0.014); line([[1.45, 0.08], [1.475, 0.15], [1.45, 0.25]], 0.012)
  }
  for (const [x, w] of [[1.075, 0.1], [1.04, 0.08]]) kit.ball(head, '#b0837f', w, x, face(x, 0), 0, 0.03, w).scale.x = 0.022
  // Her crown: a row of sharp little summits with snow on.
  for (let i = -3; i <= 3; i++) { const z = i * 0.115, tall = [0.44, 0.3, 0.38, 0.28][Math.abs(i)], x = 1.72 - 0.35 * z * z, y = 0.6 - 1.1 * z * z, spike = kit.group(head, x, y, z); spike.rotation.set(i * 0.12, 0, -0.75); kit.cone(spike, '#8d9299', 0.1, tall, 0, 0, 0, 5); kit.cone(spike, '#f7fafc', 0.058, tall * 0.5, 0, tall * 0.53, 0, 5) }
  const body = (x: number, z: number) => {
    const chest = dome(x, z, 0.32, 0, 0.78, 0.6, 0.66), waist = limb(x, z, [0.2, 0], [-0.5, 0], 0.5, 0.52)
    const arms = Math.max(...[-1, 1].map((s) => Math.max(limb(x, z, [0.62, s * 0.5], [0.02, s * 0.62], 0.17, 0.56), limb(x, z, [0.02, s * 0.62], [0.12, s * 0.1], 0.13, 0.78))))
    return Math.max(chest + bump(x, z, 0.46, 0.23, 0.17, 0.17, 0.24) + bump(x, z, 0.46, -0.23, 0.17, 0.17, 0.24), waist, arms)
  }
  const sleeve = (x: number, z: number) => [-1, 1].some((s) => limb(x, z, [0.62, s * 0.5], [0.02, s * 0.62], 0.15, 1) > 0.2 || limb(x, z, [0.02, s * 0.62], [0.12, s * 0.1], 0.12, 1) > 0.2)
  relief(kit, bust, [-0.4, 1.1, -0.85, 0.85], 0.075, body, (x, z, y) => (sleeve(x, z) || y < 0.42 ? '#858b94' : x > 0.72 && Math.abs(z) < 0.3 ? '#c9c6c1' : '#f0f5f8'))
  const skirt = (x: number, z: number) => {
    const k = (-0.1 - x) / 2.1, w = lerp(0.5, 0.74, k)
    if (x < -2.45) return 0
    return Math.max(dome(z, 0, 0, 0, w, 1, lerp(0.54, 0.3, k)) * (x < -2.25 ? (x + 2.45) / 0.2 : 1) + 0.035 * Math.sin(z * 17 + x) * (Math.abs(z) < w * 0.92 ? 1 : 0), limb(x, z, [-0.3, 0.16], [-2.05, 0.19], 0.2, lerp(0.6, 0.46, k)), limb(x, z, [-0.3, -0.16], [-2.05, -0.19], 0.2, lerp(0.6, 0.46, k)), dome(x, z, -2.08, 0.18, 0.17, 0.14, 0.82), dome(x, z, -2.08, -0.18, 0.17, 0.14, 0.82))
  }
  relief(kit, gown, [-2.55, 0, -0.85, 0.85], 0.085, skirt, (x, z, y) => (x < -2.26 || y < 0.3 ? (dice(x * 9, z * 9) > 0.5 ? '#858b94' : '#787e88') : Math.sin(z * 17 + x) < -0.45 ? '#b4bfcb' : '#f0f5f8'))
}

/** A Junkers with its three engines, about 0.9 across. Faces +x. */
export function junkers(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), grey = '#8d9893'
  kit.box(g, grey, 0.62, 0.12, 0.12, -0.02, 0.09, 0); kit.box(g, grey, 0.2, 0.1, 0.09, -0.4, 0.11, 0); kit.box(g, '#2f3844', 0.09, 0.05, 0.125, 0.2, 0.17, 0)
  kit.box(g, '#7f8a86', 0.2, 0.025, 1, 0.08, 0.1, 0); kit.box(g, '#7f8a86', 0.1, 0.02, 0.36, -0.44, 0.17, 0); kit.box(g, grey, 0.12, 0.17, 0.02, -0.45, 0.16, 0)
  const props = ([[0.33, 0], [0.22, -0.25], [0.22, 0.25]] as P2[]).map(([x, z]) => { const e = kit.disk(g, '#4b5257', 0.055, 0.12, x, 0.13, z, 0.055, 9); e.rotation.z = -Math.PI / 2; const q = kit.live(g, x + 0.13, 0.13, z); kit.box(q, '#2b2f36', 0.012, 0.2, 0.025, 0, -0.1, 0); return q })
  for (const s of [-1, 1]) { const w = kit.disk(g, '#22252b', 0.045, 0.03, 0.12, 0.04, s * 0.17 - 0.015, 0.045, 10); w.rotation.x = Math.PI / 2 }
  return { g, props }
}

/** A wolf, 0.55 long, that can lift its head and howl. Faces +x. */
export function wolf(kit: Kit, p: T.Object3D, x: number, y: number, z: number, turn: number, color = '#8b8d90') {
  const g = kit.live(p, x, y, z)
  g.rotation.y = turn
  kit.ball(g, color, 0.2, 0, 0.24, 0, 0.09, 0.08); kit.ball(g, '#d9d6cd', 0.1, 0.12, 0.22, 0, 0.085, 0.07)
  for (const u of [-0.13, 0.13]) for (const v of [-0.045, 0.045]) kit.rod(g, color, [u, 0.2, v], [u, 0, v], 0.022)
  const tail = kit.live(g, -0.18, 0.26, 0); kit.ball(tail, color, 0.1, -0.07, -0.05, 0, 0.035, 0.035).rotation.z = 0.6
  const head = kit.live(g, 0.17, 0.3, 0)
  kit.ball(head, color, 0.075, 0.04, 0.05, 0, 0.06, 0.06); kit.ball(head, '#d9d6cd', 0.055, 0.11, 0.03, 0, 0.028, 0.03); kit.ball(head, '#22202b', 0.014, 0.165, 0.035, 0)
  for (const s of [-1, 1]) { kit.cone(head, color, 0.026, 0.07, 0.01, 0.095, s * 0.036, 5); kit.ball(head, '#e9b93c', 0.011, 0.095, 0.065, s * 0.034) }
  return { g, head, tail }
}
