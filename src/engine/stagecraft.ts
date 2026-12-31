// What most celebrations need: the name on the ground or in the air, something that writes it, crowds in one draw, and a camera that keeps up.
import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { lerp, part } from './ease'
import { spell, type Stroke } from './letters'
import type { Cue, Shot, Stagehand } from './party'
import type { Sound, Voice } from './sound'

export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
const UP = V(0, 1, 0), basis = new T.Matrix4(), ex = V(), ey = V(), ez = V()
/** Turns something that points along +x towards `way`, with its top towards `up`. */
export function steer(q: T.Quaternion, way: T.Vector3, up = UP) { ex.copy(way).normalize(); ez.crossVectors(ex, up).normalize(); ey.crossVectors(ez, ex); return q.setFromRotationMatrix(basis.makeBasis(ex, ey, ez)) }

/** A sheet with the name on it, for things to be written on: x to the right, y up, and z out of the paper, in letters. */
export interface Sheet { strokes: Stroke[]; wide: number; tall: number; size: number; group: T.Group; put(x: number, y: number, z?: number, out?: T.Vector3): T.Vector3 }

/** The name lying on the map or leaning over it. `at` is the middle of it, `wide` how many units it may fill, `lean` 0 stands and 1 lies flat, `yaw` turns it, in degrees. */
export function ground(s: Stagehand, word: string, { at, wide, lean = 1, yaw = 0, own }: { at: T.Vector3 | [number, number, number]; wide: number; lean?: number; yaw?: number; own?: Parameters<typeof spell>[2] }): Sheet {
  const name = spell(word, s, own), group = s.kit.live(s.root), size = wide / name.wide, rows = word.split('\n').length
  group.position.copy(Array.isArray(at) ? V(...at) : at); group.rotation.set((-lean * Math.PI) / 2, (yaw * Math.PI) / 180, 0, 'YXZ'); group.scale.setScalar(size)
  return { strokes: name.strokes, wide: name.wide, tall: 1 + (rows - 1) * 1.36, size, group, put: (x, y, z = 0, out = V()) => { group.updateMatrix(); return out.set(x, y, z).applyMatrix4(group.matrix) } }
}
/** The name in the air, always turned to the audience and as big as the picture has room for. Call `lay` first thing in play(). */
export function air(s: Stagehand, word: string, own?: Parameters<typeof spell>[2]): Sheet & { lay(y?: number, tall?: number, lean?: number): void; front: T.Vector3 } {
  const name = spell(word, s, own), group = s.kit.live(s.root), front = V(0, 0, 1), rows = word.split('\n').length
  const sheet = {
    strokes: name.strokes, wide: name.wide, tall: 1 + (rows - 1) * 1.36, size: 1, group, front,
    lay(y = 0.5, tall = 0.42, lean = 0) { name.lay(y, tall, lean); front.crossVectors(name.right, name.rise); group.position.copy(name.middle); group.quaternion.setFromRotationMatrix(basis.makeBasis(name.right, name.rise, front)); group.scale.setScalar(name.size); sheet.size = name.size },
    put: (x: number, y: number, z = 0, out = V()) => { group.updateMatrix(); return out.set(x, y, z).applyMatrix4(group.matrix) },
  }
  return sheet
}

/** The name on the ground itself, uphill and down: `floor` says how high that is. `at` is [x, z]. Things written with it use `put`, and bands take it as an option. */
export function onLand(s: Stagehand, word: string, floor: (x: number, z: number) => number, { at, wide, yaw = 0, own }: { at: [number, number]; wide: number; yaw?: number; own?: Parameters<typeof spell>[2] }) {
  const name = spell(word, s, own), size = wide / name.wide, c = Math.cos((yaw * Math.PI) / 180), n = Math.sin((yaw * Math.PI) / 180), rows = word.split('\n').length
  return { strokes: name.strokes, wide: name.wide, tall: 1 + (rows - 1) * 1.36, size, put(x: number, y: number, z = 0, out = V()) { const u = x * size, v = -y * size; out.set(at[0] + u * c + v * n, 0, at[1] - u * n + v * c); return out.setY(floor(out.x, out.z) + z * size) } }
}
/** Something laid over the land that spreads from the middle: snow, sand, a field. `k` goes from 0 to 1. Its edge is ragged. */
export function blanket(parent: T.Object3D, material: T.Material, floor: (x: number, z: number) => number, { at: [x, z], wide, deep, over = 0.05, rim = Infinity }: { at: [number, number]; wide: number; deep: number; over?: number; /** Nothing hangs over the edge of an island this big. */ rim?: number }) {
  const R = 34, A = 90, pos: number[] = [], ix: number[] = []
  for (let i = 0; i <= R; i++) for (let j = 0; j <= A; j++) { const a = (j / A) * Math.PI * 2, r = (i / R) * (1 + 0.05 * Math.sin(a * 5 + 1) + 0.04 * Math.sin(a * 11)), u0 = x + (Math.cos(a) * r * wide) / 2, v0 = z + (Math.sin(a) * r * deep) / 2, k = Math.min(1, rim / Math.hypot(u0, v0)), u = u0 * k, v = v0 * k; pos.push(u, floor(u, v) + over * (i > R - 2 ? 0.1 : 1), v); if (i < R && j < A) { const q = i * (A + 1) + j; ix.push(q, q + 1, q + A + 1, q + 1, q + A + 2, q + A + 1) } }
  const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setIndex(ix); g.computeVertexNormals()
  const m = new T.Mesh(g, material); m.userData.keep = m.userData.ghost = true; m.receiveShadow = true; m.frustumCulled = false; parent.add(m)
  return { m, spread(k: number) { m.visible = k > 0; g.setDrawRange(0, Math.round(k * R) * A * 6) } }
}

/** One pen that writes all strokes in turn, and is lifted in between. Distances are in letters. */
export function pen(strokes: Stroke[], lift = 0.35) {
  const legs: { s?: Stroke; from: number; long: number; at(k: number, out: T.Vector3): T.Vector3 }[] = [], starts: number[] = []; let sum = 0
  strokes.forEach((s, i) => {
    const a = s.at(0)
    if (i) {
      const z = strokes[i - 1], b = z.at(1), far = Math.hypot(a.x - b.x, a.y - b.y)
      if (far > 0.02) { const w = z.way(1), u = s.way(0), r = Math.min(0.5, far * 0.6), hop = new T.CubicBezierCurve3(V(b.x, b.y), V(b.x + w.x * r, b.y + w.y * r, lift), V(a.x - u.x * r, a.y - u.y * r, lift), V(a.x, a.y)), long = hop.getLength(); legs.push({ from: sum, long, at: (k, out) => hop.getPointAt(k, out) }); sum += long }
    }
    starts.push(sum); legs.push({ s, from: sum, long: s.long, at: (k, out) => { const p = s.at(k); return out.set(p.x, p.y, 0) } }); sum += s.long
  })
  const leg = (d: number) => legs[Math.max(0, legs.findLastIndex((l) => l.from <= d))], at = (d: number, out = V()) => { const x = Math.min(sum, Math.max(0, d)), l = leg(x); return l.at(Math.min(1, (x - l.from) / l.long), out) }, p = V(), q = V()
  return { long: sum, starts, at, /** Is it on the paper? */ down: (d: number) => !!leg(Math.min(sum, Math.max(0, d))).s, /** Which way it goes, smoothed over `r`. */ way(d: number, r = 0.05, out = V()) { at(Math.max(0, Math.min(sum - r, d - r)), p); at(Math.min(sum, Math.max(r, d + r)), q); return out.subVectors(q, p).normalize() } }
}

/** The strokes as a band that grows. `shown(d)` says how far the pen has come, in letters, and `z` lifts it off the paper. A `round` one is a rope or a pipe instead. */
export function band(parent: T.Object3D, strokes: Stroke[], starts: number[], material: T.Material, { half = 0.06, z = 0, round = 0, step = 0.02, put }: { half?: number; z?: number; round?: number; step?: number; put?: (x: number, y: number, z: number) => T.Vector3 } = {}) {
  const meshes = strokes.map((s, i) => {
    const n = Math.max(2, Math.ceil(s.long / step)), pos: number[] = [], nor: number[] = [], ix: number[] = [], sides = round || 1
    for (let k = 0; k <= n; k++) {
      const p = s.at(k / n), w = s.way(k / n)
      for (let e = 0; e <= sides; e++) { const a = round ? (e / sides) * Math.PI * 2 : e * Math.PI, c = Math.cos(a), h = round ? Math.sin(a) : 0; const v: [number, number, number] = [p.x - w.y * half * c, p.y + w.x * half * c, z + half * h]; pos.push(...(put ? put(...v).toArray() : v)); nor.push(...(put && !round ? [0, 1, 0] : [round ? -w.y * c : 0, round ? w.x * c : 0, round ? h : 1])) }
      if (k < n) for (let e = 0; e < sides; e++) { const q = k * (sides + 1) + e; ix.push(q, q + 1, q + sides + 1, q + 1, q + sides + 2, q + sides + 1) }
    }
    const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('normal', new T.Float32BufferAttribute(nor, 3)).setIndex(ix), m = new T.Mesh(g, material)
    m.userData.keep = m.userData.ghost = true; m.frustumCulled = false; parent.add(m)
    // Round ends, or a letter looks sawn off.
    const caps = [0, 1].map((k) => { const p = s.at(k), c = new T.Mesh(round ? new T.SphereGeometry(half, 10, 8) : new T.CircleGeometry(half, 14), material); if (put) { c.position.copy(put(p.x, p.y, z)); const u = put(p.x + 1, p.y, z).setY(c.position.y); c.scale.setScalar(u.distanceTo(c.position)); c.rotation.x = -Math.PI / 2 } else c.position.set(p.x, p.y, z); c.userData.keep = c.userData.ghost = true; parent.add(c); return c })
    // And round corners, or a sharp one has a hole in it.
    const bends = Array.from({ length: n - 1 }, (_, k) => k + 1).filter((k) => s.way((k - 0.5) / n).dot(s.way((k + 0.5) / n)) < 0.9).map((k) => { const p = s.at(k / n), c = caps[0].clone(); if (put) c.position.copy(put(p.x, p.y, z)); else c.position.set(p.x, p.y, z); c.userData = { keep: true, ghost: true }; parent.add(c); return { c, at: k / n } })
    return { m, caps, bends, n, per: sides * 6, from: starts[i], long: s.long }
  })
  return { shown(d: number) { for (const { m, caps, bends, n, per, from, long } of meshes) { const k = part(d, from, from + long); m.visible = k > 0; m.geometry.setDrawRange(0, Math.round(k * n) * per); caps[0].visible = k > 0; caps[1].visible = k >= 1; for (const b of bends) b.c.visible = k > b.at } } }
}

/** Something built with the kit, as one shape with its own colours, for a crowd of them. */
export function mould(build: (g: T.Group) => void) {
  const g = new T.Group(); build(g); g.updateMatrixWorld(true)
  const all: T.BufferGeometry[] = []
  g.traverse((o) => {
    if (!(o instanceof T.Mesh)) return
    const q = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrixWorld) as T.BufferGeometry, n = q.attributes.position.count, c = (o.material as T.MeshStandardMaterial).color, hue = new Float32Array(n * 3), own = q.attributes.color
    for (let i = 0; i < n; i++) hue.set([c.r * (own?.getX(i) ?? 1), c.g * (own?.getY(i) ?? 1), c.b * (own?.getZ(i) ?? 1)], i * 3)
    for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal') q.deleteAttribute(k)
    all.push(q.setAttribute('color', new T.BufferAttribute(hue, 3)))
  })
  return mergeGeometries(all)
}
/** Many of the same thing in one draw. Say where each one is, every time, and `send`. */
export function crowd(parent: T.Object3D, shape: T.BufferGeometry, n: number, material: T.Material = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.86 })) {
  const mesh = new T.InstancedMesh(shape, material, n), m = new T.Matrix4(), s = V(), c = new T.Color()
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage); mesh.userData.keep = mesh.userData.live = mesh.userData.ghost = true; mesh.frustumCulled = false; parent.add(mesh)
  for (let i = 0; i < n; i++) mesh.setColorAt(i, c.set('#ffffff'))
  return {
    n, mesh,
    put(i: number, p: T.Vector3, q: T.Quaternion, size: number | T.Vector3 = 1) { mesh.setMatrixAt(i, m.compose(p, q, typeof size === 'number' ? s.setScalar(Math.max(1e-4, size)) : size)) },
    tint(i: number, color: T.ColorRepresentation) { mesh.setColorAt(i, c.set(color)) },
    send() { mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true },
  }
}

/** Shots that follow something. The camera trails its goal, so this aims a little ahead. */
export function follow(f: (t: number) => T.Vector3, from: number, to: number, look: (t: number) => Omit<Shot, 'at' | 'target'> & { off?: [number, number, number] }, step = 0.2): Shot[] {
  const calm = (t: number) => { const v = V(); for (let i = -3; i <= 3; i++) v.add(f(Math.min(to, Math.max(from, t + i * 0.08)))); return v.divideScalar(7) }, out: Shot[] = []
  for (let t = from; t <= to + 1e-6; t += step) { const { off = [0, 0, 0], ...rest } = look(t), a = calm(t), b = calm(t + 0.05); out.push({ at: t, ...rest, target: b.sub(a).multiplyScalar(4.4).add(a).add(V(...off)).toArray() }) }
  return out
}
/** Takes something of the map away while the show is on, also when somebody skips it. `when` can say more exactly. */
export function away(root: T.Object3D, o: T.Object3D, when = () => true) {
  let own = o.visible
  Object.defineProperty(o, 'visible', { configurable: true, get: () => own && !(root.visible && when()), set: (v: boolean) => { own = v } })
}
/** The numbers of a chord, at once. */
export const chord = (sound: Sound, at: number, notes: number[], { dur = 2, vol = 0.045, voice = 'organ' as Voice } = {}): Cue => [at, () => notes.forEach((n) => sound.note(n, { dur, vol, voice }))]
/** A steady beat of something, n times. */
export const beat = (from: number, step: number, n: number, run: (i: number) => void): Cue[] => Array.from({ length: n }, (_, i) => [from + i * step, () => run(i)])
/** How far along a pen is that starts gently and slows down at the end. */
export const pace = (t: number, a: number, b: number, soft = 0.12) => { const k = part(t, a, b), c = 1 / (1 - soft); return k < soft ? (c * k * k) / (2 * soft) : k > 1 - soft ? 1 - (c * (1 - k) ** 2) / (2 * soft) : c * (k - soft / 2) }
export { lerp }
