// The town that is not a sight: streets of wooden houses, the rebuilt centre, gardens and the forest above.
import * as T from 'three'
import { TAU, dice } from '@/engine/ease'
import type { Kit } from '@/engine/kit'
import { trail } from '../parts'
import { R, SHORE, height, lanes, main, site, vardevegen } from './land'
import { rosy } from './secrets'

/** A wooden house in few pieces: there are hundreds. The gable faces +z, and the foundation reaches down the slope. */
export function home(kit: Kit, p: T.Object3D, color: string, x: number, z: number, { w = 0.42, d = 0.5, h = 0.3, roof = '#565058', turn = 0, y = height(x, z), seed = x * 7 + z } = {}) {
  const g = kit.group(p, x, y, z), a = w / 2, up = w * 0.42; g.rotation.y = turn
  kit.box(g, '#a7a39b', w - 0.02, 0.3, d - 0.02, 0, -0.27, 0)
  kit.cut(g, color, [[-a, 0], [a, 0], [a, h], [0, h + up], [-a, h]], d)
  const slope = Math.atan2(up, a), len = Math.hypot(up, a) + 0.06
  for (const s of [-1, 1]) kit.box(g, roof, len, 0.04, d + 0.09, (s * a) / 2 + s * 0.02, h + up / 2 - 0.012, 0).rotation.z = -s * slope
  for (const s of [-1, 1]) {
    for (const k of [-0.22, 0.22]) { kit.box(g, dice(seed, k + s) > 0.4 ? kit.window : kit.windowOff, w * 0.2, h * 0.42, d + 0.02, k * w, h * 0.32, 0); kit.box(g, dice(seed + 3, k + s) > 0.5 ? kit.window : kit.windowOff, w + 0.02, h * 0.38, d * 0.18, 0, h * 0.34, k * d) }
    if (s > 0) kit.box(g, '#fff8ec', w * 0.16, h * 0.32, d + 0.018, 0, h * 0.98, 0)
  }
  kit.box(g, '#9c5a48', 0.06, 0.16, 0.06, a * 0.3, h + up * 0.7, -d * 0.2)
  return g
}
const leaf = new T.IcosahedronGeometry(1, 1)
export function shrub(kit: Kit, p: T.Object3D, x: number, z: number, size: number, color = '#6fa653', y = height(x, z)) {
  const m = kit.mesh(p, leaf.clone(), color, x, y + size * 0.75, z); m.scale.set(size * 0.62, size * 0.78, size * 0.62); m.rotation.y = dice(x, z) * TAU
  if (size > 0.24) kit.rod(p, '#7a5a42', [x, y - 0.05, z], [x, y + size * 0.4, z], 0.02)
}
const petal = new T.IcosahedronGeometry(1, 0)
/** A green bush with roses all over the top and sides. Without them it is an egg. */
export function rosebush(kit: Kit, p: T.Object3D, x: number, z: number, size: number, color: string, y = height(x, z)) {
  shrub(kit, p, x, z, size, '#4f8f4a', y)
  const n = 18, turn = dice(x, z) * TAU
  for (let i = 0; i < n; i++) {
    const up = 0.95 - (i / n) * 1.15, out = Math.sqrt(1 - up * up), a = turn + i * 2.4, r = size * (0.13 + 0.05 * dice(i, x))
    const m = kit.mesh(p, petal.clone(), i % 4 === 3 ? '#ffd9e0' : color, x + Math.cos(a) * out * size * 0.6, y + size * (0.75 + up * 0.76), z + Math.sin(a) * out * size * 0.6); m.scale.setScalar(r); m.rotation.set(i, a, 0)
  }
}
export function pine(kit: Kit, p: T.Object3D, x: number, z: number, size: number, y = height(x, z)) {
  const c = dice(x, z) > 0.5 ? '#2f6b4a' : '#38764c'
  for (let i = 0; i < 2; i++) kit.cone(p, c, size * (0.3 - i * 0.1), size * 0.62, x, y + size * i * 0.38 - 0.03, z, 6)
}

export function town(kit: Kit, root: T.Object3D, keep: [x: number, z: number, r: number][]) {
  for (const r of Object.values(main)) trail(kit, root, '#8a8d93', r, 0.24, height, 0.045)
  for (const r of lanes) trail(kit, root, '#a5a8a4', r, 0.12, height, 0.04)
  trail(kit, root, '#b9ab8c', vardevegen, 0.1, height, 0.05)
  // Everything that must stay clear: streets as rows of little circles, and the sites.
  const streets: [number, number, number][] = [...Object.values(main).map((r) => [r, 0.12] as const), ...lanes.map((r) => [r, 0.06] as const), [vardevegen, 0.05] as const].flatMap(([r, w]) => {
    const c = new T.CatmullRomCurve3(r.map(([a, b]) => new T.Vector3(a, 0, b)))
    return c.getSpacedPoints(Math.ceil(c.getLength() / 0.12)).map((v): [number, number, number] => [v.x, v.z, w])
  })
  const taken = [...keep], built: [number, number, number][] = []
  const inSite = (x: number, z: number, r: number) => Object.values(site).some((s) => Math.abs(x - s.x) < s.w + r && Math.abs(z - s.z) < s.d + r)
  const free = (x: number, z: number, r: number) => Math.hypot(x, z) < R - 0.75 && !inSite(x, z, r) && !taken.some(([a, b, q]) => Math.hypot(x - a, z - b) < q + r)
  const clear = (x: number, z: number, r: number) => streets.every(([a, b, w]) => Math.abs(x - a) > r + w || Math.abs(z - b) > r + w || Math.hypot(x - a, z - b) > r + w)
  const dry = (x: number, z: number, r: number) => [[0, 0], [r, r], [-r, r], [r, -r], [-r, -r]].every(([a, b]) => height(x + a, z + b) > 0.17)
  const lowest = (x: number, z: number, r: number) => Math.max(height(x, z) - 0.04, Math.min(...[[r, r], [-r, r], [r, -r], [-r, -r]].map(([a, b]) => height(x + a, z + b))) + 0.02)
  const coats = ['#fbf7ec', '#f6efdc', '#f3d98a', '#fbf7ec', '#c9554a', '#e9c48f', '#b9c8c9', '#fbf7ec', '#d98f63', '#8fa9b5', '#e8e2d2', '#a34a40'], tiles = ['#565058', '#6a5b58', '#8c4f42', '#4c545f', '#75493f']
  const stucco = ['#efe6d2', '#e9cfa6', '#d9b09a', '#dfe3de', '#e7d9a2', '#cfd8dc', '#f3efe4']
  // Houses with their eaves, so that no roof runs into the next one or over a street.
  type Plot = [x: number, z: number, w: number, d: number, turn: number]
  const plots: Plot[] = []
  const local = ([x, z, , , r]: Plot, a: number, b: number) => [(a - x) * Math.cos(r) - (b - z) * Math.sin(r), (a - x) * Math.sin(r) + (b - z) * Math.cos(r)]
  const apart = (p: Plot, q: Plot) => {
    const [u, v] = local(p, q[0], q[1]), c = Math.abs(Math.cos(q[4] - p[4])), s = Math.abs(Math.sin(q[4] - p[4]))
    return Math.abs(u) > p[2] + q[2] * c + q[3] * s || Math.abs(v) > p[3] + q[2] * s + q[3] * c
  }
  const fits = (p: Plot) => plots.every((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) > 1.2 || apart(p, q) || apart(q, p))
    && streets.every(([a, b, w]) => { if (Math.abs(a - p[0]) > 0.7 || Math.abs(b - p[1]) > 0.7) return true; const [u, v] = local(p, a, b); return Math.hypot(Math.max(0, Math.abs(u) - p[2]), Math.max(0, Math.abs(v) - p[3])) > w - 0.02 })
  const place = (x: number, z: number, turn: number, centre: boolean, seed: number) => {
    const big = centre ? 0.36 : 0.27
    if (!free(x, z, big) || !dry(x, z, big * 0.8) || !clear(x, z, big * 0.86)) return
    const y = lowest(x, z, big * 0.7)
    const wide = centre ? 0.52 + 0.14 * dice(seed, 5) : 0.36 + 0.08 * dice(seed, 1), deep = centre ? 0.46 : 0.42 + 0.1 * dice(seed, 2), way = turn + (!centre && dice(seed, 9) > 0.55 ? Math.PI / 2 : 0), plot: Plot = [x, z, wide / 2 + 0.05, deep / 2 + 0.05, way]
    if (!fits(plot)) return
    if (centre) { const h = 0.5 + 0.28 * dice(seed, 6); kit.box(root, '#a7a39b', 0.5, 0.3, 0.42, x, y - 0.27, z).rotation.y = turn; kit.block(root, stucco[Math.floor(dice(seed, 7) * stucco.length)], wide, h, deep, x, z, { y, turn, floors: h > 0.64 ? 3 : 2, bays: 2 }) }
    else home(kit, root, coats[Math.floor(dice(seed, 3) * coats.length)], x, z, { w: wide, d: deep, h: 0.24 + 0.12 * dice(seed, 4), roof: tiles[Math.floor(dice(seed, 8) * tiles.length)], turn: way, y, seed })
    plots.push(plot); taken.push([x, z, big]); built.push([x, z, big])
  }
  // Along both sides of every street.
  let n = 0
  for (const [k, r] of [...Object.values(main), ...lanes].entries()) {
    const c = new T.CatmullRomCurve3(r.map(([a, b]) => new T.Vector3(a, 0, b))), long = c.getLength(), wide = k < 3 ? 0.12 : 0.06
    for (let s = 0.25; s < long; s += 0.16) for (const side of [-1, 1]) {
      const v = c.getPointAt(s / long), d = c.getTangentAt(s / long), core = Math.abs(v.x + 0.6) < 4.2 && v.z < SHORE + 1.7 && k < 3, off = wide + (core ? 0.37 : 0.29) + 0.05 * dice(n++, 2)
      place(v.x - d.z * side * off, v.z + d.x * side * off, Math.atan2(d.z * side, -d.x * side), core, n)
    }
  }
  // The gardens in between, thinner up the hill.
  for (let i = 0; i < 1000; i++) {
    const x = (dice(i, 21) * 2 - 1) * 19, z = SHORE - 2 + dice(i, 22) * 10.5, y = height(x, z)
    if (y > 0.2 && y < 1.9 - dice(i, 23) * 0.8) place(x, z, Math.PI + 0.5 * (dice(i, 24) - 0.5), false, i + 5000)
  }
  const open = (x: number, z: number, r: number) => free(x, z, r) && dry(x, z, 0.12) && clear(x, z, r)
  for (let i = 0; i < 900; i++) { const x = (dice(i, 31) * 2 - 1) * 20, z = SHORE - 3 + dice(i, 32) * 12, y = height(x, z), size = 0.16 + 0.2 * dice(i, 33); if (y < 2.2 && open(x, z, size * 0.62)) { const c = ['#6fa653', '#5f9a4c', '#86b35c'][Math.floor(dice(i, 34) * 3.25)]; if (c) shrub(kit, root, x, z, size, c); else rosebush(kit, root, x, z, size * 0.66, rosy[i % 2]) } }
  for (let i = 0; i < 1500; i++) { const x = (dice(i, 41) * 2 - 1) * 20.5, z = SHORE + 1 + dice(i, 42) * 15, y = height(x, z); if (y > 1.35 + 0.7 * dice(i, 43) && y < 4.3 && open(x, z, 0.17)) pine(kit, root, x, z, 0.4 + 0.3 * dice(i, 44)) }
  return { built, open }
}
