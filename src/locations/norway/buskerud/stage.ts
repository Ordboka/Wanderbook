// What the celebrations in shows/ share: room to work in, the county itself as an actor (its hills, trees, houses and water can take another colour, bend or step aside), and a line that is drawn over the land.
import * as T from 'three'
import { paint } from '@/engine/bake'
import { readBorder } from '@/engine/border'
import { V, away } from '@/engine/stagecraft'
import border from './border.json'
import { AWAY, RIM } from './parts'
import data from './relief.json'
import { lerp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import type { pen } from '@/engine/stagecraft'
import type { Shot, Stagehand } from '@/engine/party'
import { readRelief, type ReliefData } from '@/engine/relief'

export const NAME = 'BUSKERUD'
/** A phone opens this map from the west, 71 degrees further round and from further away. */
export const isTall = () => typeof innerWidth !== 'undefined' && innerWidth / innerHeight < 0.8
/** The same shots on a phone. `high` is `near` there. */
export const seen = (tall: boolean, shots: (Shot & { high?: number })[]): Shot[] => shots.map(({ high, ...s }) => (tall ? { ...s, turn: (s.turn ?? 0) + 71, near: high ?? (s.near ?? 1) * 0.76 } : s))
/** Clouds and geese wait, and so does whatever moves in the box between these corners. */
export function clear({ root, target }: Stagehand, [x0, z0, x1, z1]: [number, number, number, number], ...ids: string[]) {
  const mine = ids.map((id) => target(id)); for (const o of mine) away(root, o)
  for (const o of root.parent?.children ?? []) if (o !== root && o.userData.live && !mine.includes(o)) away(root, o, () => o.position.y > 2.6 || (o.position.x > x0 && o.position.x < x1 && o.position.z > z0 && o.position.z < z1))
}
// ---------- the county as an actor ----------
/** What a corner of the map belongs to: the land, a tree, something small like a house, or what never moves (roads, rails). */
export const LAND = 0, TREE = 1, HOUSE = 3, OTHER = 4
export interface Home { x: number; z: number; kind: number }
/** How high the uppermost of these triangles is. The land has a second, lower layer in some places. */
function skin(a: number[]) {
  const C = 0.3, W = 200, bins: number[][] = [], at = (v: number) => Math.floor(v / C) + W / 2
  for (let i = 0; i < a.length; i += 9) for (let u = at(Math.min(a[i], a[i + 3], a[i + 6])); u <= at(Math.max(a[i], a[i + 3], a[i + 6])); u++) for (let v = at(Math.min(a[i + 2], a[i + 5], a[i + 8])); v <= at(Math.max(a[i + 2], a[i + 5], a[i + 8])); v++) (bins[u * W + v] ??= []).push(i)
  return (x: number, z: number) => { let y = 0; for (const i of bins[at(x) * W + at(z)] ?? []) { const ax = a[i], az = a[i + 2], bx = a[i + 3], bz = a[i + 5], cx = a[i + 6], cz = a[i + 8], d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz), u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d; if (u > -1e-4 && v > -1e-4 && u + v < 1.0001) y = Math.max(y, u * a[i + 1] + v * a[i + 4] + (1 - u - v) * a[i + 7]) } return y }
}
/** The map has been melted into one mesh. This finds the land, the trees and the houses in it again: `ground` is exactly what you see, `rails` how high a railway is there (or 0), `homes` is where every tree and farm stands. */
export function county({ kit, root }: Pick<Stagehand, 'kit' | 'root'>) {
  const world = root.parent!, all: T.Mesh[] = [], panes: T.Mesh[] = [], waters: T.Mesh[] = []
  const visit = (o: T.Object3D) => { if (o === root) return; if (o instanceof T.Mesh && !(o instanceof T.InstancedMesh)) { const m = o.material; if (m === paint) all.push(o); else if ((m as T.Material).userData.water) waters.push(o); else if (m === kit.window || m === kit.windowOff) panes.push(o) } o.children.forEach(visit) }
  visit(world)
  const size = (m: T.Mesh) => m.geometry.attributes.position.count, map = all.filter((m) => m.parent === world).sort((a, b) => size(b) - size(a))[0], own = panes.filter((m) => m.parent === world)
  // A new thing begins where the index never looks back again. The longest run of loose triangles is the land, with the roads laid over it.
  const parts = (g: T.BufferGeometry) => { const ix = g.index!.array, n = ix.length, least = new Uint32Array(n + 1); least[n] = 4e9; for (let i = n - 1; i >= 0; i--) least[i] = Math.min(least[i + 1], ix[i]); const out: [number, number][] = []; let from = 0, top = 0; for (let i = 0; i < n; i += 3) { if (i && least[i] > top) { out.push([from, top]); from = least[i] } top = Math.max(top, ix[i], ix[i + 1], ix[i + 2]) } out.push([from, top]); return out }
  const g = map.geometry, pos = g.attributes.position, col = g.attributes.color, list = parts(g), run = { a: 0, b: -1 }; for (let i = 0, from = 0; i <= list.length; i++) if (i === list.length || list[i][1] - list[i][0] !== 2) { if (i - from > run.b - run.a + 1) { run.a = from; run.b = i - 1 } from = i + 1 }
  const c = new T.Color(), like = (v: number, hexes: string[]) => hexes.some((h) => { c.set(h); return Math.abs(col.getX(v) - c.r) + Math.abs(col.getY(v) - c.g) + Math.abs(col.getZ(v) - c.b) < 0.02 }), WAYS = ['#8f867d', '#5d4a3c', '#4d4850', '#8a5546'], WOOD = ['#2f6048', '#3a6b46', '#6b4a35', '#7a5a42', '#e0b03c', '#cf7f35']
  // Whatever touches belongs together: a farm with its barn, a tree with its trunk.
  const n = list.length, box = new Float32Array(n * 6), up = Int32Array.from({ length: n }, (_, i) => i), top = (i: number): number => { while (up[i] !== i) i = up[i] = up[up[i]]; return i }, cells = new Map<number, number[]>(), home = new Float32Array(pos.count * 4), tri: number[] = [], track: number[] = [], kind = new Uint8Array(n)
  list.forEach(([a, b], i) => { const o = i * 6; box.set([1e9, 1e9, 1e9, -1e9, -1e9, -1e9], o); for (let v = a; v <= b; v++) for (let k = 0; k < 3; k++) { const q = pos.getComponent(v, k); if (q < box[o + k]) box[o + k] = q; if (q > box[o + 3 + k]) box[o + 3 + k] = q }
    kind[i] = i >= run.a && i <= run.b ? (like(a, WAYS) ? OTHER : LAND) : Math.max(box[o + 3] - box[o], box[o + 5] - box[o + 2]) > 1.3 ? OTHER : like(a, WOOD) ? TREE : HOUSE; if (kind[i] === LAND) { for (let v = a; v <= b; v++) tri.push(pos.getX(v), pos.getY(v), pos.getZ(v)); return } if (kind[i] === OTHER) { if (like(a, WAYS)) for (let v = a; v <= b; v++) track.push(pos.getX(v), pos.getY(v), pos.getZ(v)); return }
    for (let x = Math.floor(box[o] / 0.5); x <= box[o + 3] / 0.5; x++) for (let z = Math.floor(box[o + 2] / 0.5); z <= box[o + 5] / 0.5; z++) { const key = x * 4096 + z, l = cells.get(key) ?? []; if (!l.length) cells.set(key, l); for (const j of l) if (kind[j] === kind[i] && [0, 1, 2].every((k) => box[o + k] < box[j * 6 + 3 + k] && box[j * 6 + k] < box[o + 3 + k])) up[top(i)] = top(j); l.push(i) } })
  const whole = new Map<number, number[]>(); list.forEach((_, i) => { if (kind[i] === LAND || kind[i] === OTHER) return; const r = top(i), w = whole.get(r) ?? [1e9, 1e9, -1e9, -1e9]; whole.set(r, [Math.min(w[0], box[i * 6]), Math.min(w[1], box[i * 6 + 2]), Math.max(w[2], box[i * 6 + 3]), Math.max(w[3], box[i * 6 + 5])]) })
  const homes: Home[] = [], at = new Map<number, Home>(); for (const [r, [x0, z0, x1, z1]] of whole) { const h = { x: (x0 + x1) / 2, z: (z0 + z1) / 2, kind: kind[r] === HOUSE && Math.max(x1 - x0, z1 - z0) > 2.2 ? OTHER : kind[r] }; at.set(r, h); homes.push(h) }
  list.forEach(([a, b], i) => { const h = kind[i] === LAND || kind[i] === OTHER ? { x: (box[i * 6] + box[i * 6 + 3]) / 2, z: (box[i * 6 + 2] + box[i * 6 + 5]) / 2, kind: kind[i] } : at.get(top(i))!; for (let v = a; v <= b; v++) home.set([h.x, h.z, h.kind, -1], v * 4) })
  const stands = homes.filter((h) => h.kind === HOUSE), near = (x: number, z: number) => stands.reduce((a, b) => (Math.hypot(b.x - x, b.z - z) < Math.hypot(a.x - x, a.z - z) ? b : a), stands[0])
  for (const m of own) { const p = m.geometry.attributes.position, h4 = new Float32Array(p.count * 4); for (const [a, b] of parts(m.geometry)) { const x = (p.getX(a) + p.getX(b)) / 2, z = (p.getZ(a) + p.getZ(b)) / 2, h = near(x, z), mine = h && Math.hypot(h.x - x, h.z - z) < 0.6; for (let v = a; v <= b; v++) h4.set(mine ? [h.x, h.z, HOUSE, -1] : [x, z, OTHER, -1], v * 4) } m.geometry.setAttribute('home', new T.BufferAttribute(h4, 4)) }
  g.setAttribute('home', new T.BufferAttribute(home, 4))
  const ground = skin(tri), rails = skin(track)
  /** Whatever stands where `when` gives a number gets that number, for the shader. */
  const aside = (when: (x: number, z: number, kind: number) => number) => { for (const m of [map, ...own]) { const h = m.geometry.attributes.home as T.BufferAttribute; let hx = NaN, hz = NaN, hk = -1, w = -1; for (let v = 0; v < h.count; v++) { const x = h.getX(v), z = h.getY(v), k = h.getZ(v); if (k === LAND || k === OTHER) { h.setW(v, -1); continue } if (x !== hx || z !== hz || k !== hk) { hx = x; hz = z; hk = k; w = when(x, z, k) } h.setW(v, w) } h.needsUpdate = true } }
  /** The same ground when every corner of it has moved by `lift`: what you see, and stand on, after the shader has done so. */
  const moved = (lift: (x: number, z: number) => number) => { const t = tri.slice(); for (let i = 0; i < t.length; i += 3) t[i + 1] += lift(t[i], t[i + 2]); return skin(t) }
  return { map, all, panes, own, waters, ground, rails, moved, homes, aside }
}
export type County = ReturnType<typeof county>

/** While the show is on, everything painted on the map also goes through this: `w` is where it is and `home` what it belongs to (x, z, kind, what `aside` said). `shape` may move `w`, `color` may change `c` and add `glow`, `lamp` does the same for the windows and `water` for lakes, rivers and the sea. */
export function repaint({ root }: Stagehand, { map, all, panes, own, waters }: County, key: string, uniforms: Record<string, T.IUniform>, { head = '', shape = '', color = '', lamp = '', water = '' }: { head?: string; shape?: string; color?: string; lamp?: string; water?: string }) {
  const hook = (m: T.Material, body: string, has: boolean, id: string, first?: T.Material['onBeforeCompile']) => {
    m.onBeforeCompile = (s, r) => {
      first?.(s, r); Object.assign(s.uniforms, uniforms)
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${has ? 'attribute vec4 home;' : 'const vec4 home=vec4(0.,0.,5.,-1.);'}varying vec3 vW;varying vec4 vHome;\n${NOISE}${head}`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>\nvec3 w=(modelMatrix*vec4(position,1.)).xyz,w0=w;vHome=home;{${shape}}vW=w;transformed+=(inverse(modelMatrix)*vec4(w-w0,0.)).xyz;`)
      if (body) s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW;varying vec4 vHome;\n${NOISE}${head}`)
        .replace('#include <color_fragment>', `#include <color_fragment>\nvec3 w=vW,c=diffuseColor.rgb,glow=vec3(0.);vec4 home=vec4(vHome.xy,floor(vHome.z+.5),vHome.w);{${body}}diffuseColor.rgb=c;`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=glow;')
    }
    m.customProgramCacheKey = () => key + id + has; return m
  }
  const kinds = [true, false].map((has) => ({ skin: hook(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.86 }), color || 'c=c;', has, 'skin'), pane: hook(new T.MeshStandardMaterial({ color: '#5d7389', roughness: 0.35 }), lamp || 'c=c;', has, 'pane'), depth: hook(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }), '', has, 'depth') }))
  const swap = (m: T.Mesh, mine: T.Material, depth: T.Material) => {
    let was = m.material; Object.defineProperty(m, 'material', { configurable: true, get: () => (root.visible ? mine : was), set: (v) => { was = v } })
    if (shape) Object.defineProperty(m, 'customDepthMaterial', { configurable: true, get: () => (root.visible ? depth : undefined), set: () => {} })
  }
  for (const m of all) { const k = kinds[m === map ? 0 : 1]; swap(m, k.skin, k.depth) }
  for (const m of lamp ? panes : own) { const k = kinds[own.includes(m) ? 0 : 1]; swap(m, k.pane, k.depth) }
  if (water) for (const m of waters) { const old = m.material as T.MeshStandardMaterial; swap(m, hook(new T.MeshStandardMaterial({ color: old.color, roughness: old.roughness }), water, false, `water ${old.color.getHexString()}`, old.onBeforeCompile), new T.MeshDepthMaterial()) }
}
const NOISE = 'float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}vec2 uvOf(vec2 a){return a*vec2(1./56.,1./44.)+.5;}vec2 rd(sampler2D m,vec4 b,vec2 p){vec2 u=(p-b.xy)/b.zw;return u.x<0.||u.y<0.||u.x>1.||u.y>1.?vec2(9.,0.):texture2D(m,u).rg;}\n'
/** A picture of the whole map for a shader: read it at `uvOf(w.xz)`. */
export function chart(value: (x: number, z: number) => number, wide = 560, deep = 440) {
  const data = new Uint8Array(wide * deep); for (let j = 0; j < deep; j++) for (let i = 0; i < wide; i++) data[j * wide + i] = Math.round(255 * Math.min(1, Math.max(0, value(((i + 0.5) / wide - 0.5) * 56, ((j + 0.5) / deep - 0.5) * 44))))
  const t = new T.DataTexture(data, wide, deep, T.RedFormat); t.magFilter = t.minFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t
}
/** Which ground belongs to the county. Measured with the same map as in parts.ts. */
export const inside = () => readBorder(border, readRelief(data as ReliefData, { perKm: 0.235, rise: 1.25, rim: RIM.r - 0.05, squeeze: RIM.squeeze, turn: RIM.turn, center: [60.2, 8.985], away: AWAY, bank: 0.1, soft: 0 })).own
/** A line through many spots [x, z, when], as a picture for the shader: `rd(map, box, w.xz)` is how far it is to the line (up to `R`, in units) and when the pen came by. */
export function trace(spots: [x: number, z: number, at: number][], R = 0.75, fine = 36) {
  const xs = spots.map((s) => s[0]), zs = spots.map((s) => s[1]), x0 = Math.min(...xs) - R - 0.1, z0 = Math.min(...zs) - R - 0.1, W = Math.max(...xs) + R + 0.1 - x0, H = Math.max(...zs) + R + 0.1 - z0, w = Math.ceil(W * fine), h = Math.ceil(H * fine), far = new Float32Array(w * h).fill(R), when = new Float32Array(w * h), r = R * fine
  for (const [x, z, at] of spots) { const px = (x - x0) * fine - 0.5, pz = (z - z0) * fine - 0.5; for (let v = Math.max(0, Math.ceil(pz - r)); v <= Math.min(h - 1, pz + r); v++) for (let u = Math.max(0, Math.ceil(px - r)); u <= Math.min(w - 1, px + r); u++) { const d = Math.hypot(u - px, v - pz) / fine, q = v * w + u; if (d < far[q]) { far[q] = d; when[q] = at } } }
  const data = new Uint16Array(w * h * 2); for (let i = 0; i < w * h; i++) { data[i * 2] = T.DataUtils.toHalfFloat(far[i]); data[i * 2 + 1] = T.DataUtils.toHalfFloat(when[i]) }
  const map = new T.DataTexture(data, w, h, T.RGFormat, T.HalfFloatType); map.minFilter = map.magFilter = T.LinearFilter; map.needsUpdate = true
  return { map: { value: map }, box: { value: new T.Vector4(x0, z0, w / fine, h / fine) }, near(x: number, z: number) { const u = Math.round((x - x0) * fine - 0.5), v = Math.round((z - z0) * fine - 0.5); return u < 0 || v < 0 || u >= w || v >= h ? R : far[v * w + u] } }
}
/** Lays a softer bed under a name on the hills: `bed` is how much every spot rises or sinks (for the shader: `(texture2D(bed,uvOf(p)).r-.5)*2.`), `floor` what to stand on afterwards. */
export function bedding({ ground, moved }: County, near: (x: number, z: number) => number, much = 0.8, inner = 0.3, outer = 0.7) {
  const calm = (x: number, z: number) => { let sum = 0; for (let i = 0; i < 12; i++) sum += Math.max(0, ground(x + Math.cos(i * 2.4) * 0.3 * Math.sqrt(i), z + Math.sin(i * 2.4) * 0.3 * Math.sqrt(i))); return sum / 12 }
  const lift = (x: number, z: number) => { const far = near(x, z); if (far >= outer) return 0; const k = Math.min(1, (outer - far) / (outer - inner)), y = ground(x, z); return y < 0.03 ? 0 : much * k * k * (3 - 2 * k) * (calm(x, z) - y) }
  const top = moved(lift)
  return { bed: { value: chart((x, z) => 0.5 + lift(x, z) / 2) }, floor: (x: number, z: number) => Math.max(0.02, top(x, z)) }
}

// ---------- a line over the land ----------
export interface Step { x: number; z: number; /** Over the ground. */ up: number; /** Is it on the paper, or lifted? */ on: boolean; d: number }
/** One line through the county and then through all the letters. `pre` are spots on the way there, `up` how high it hops over something at a spot, and `lift` how high between two strokes. The name is from `T0` to `T1`. */
export function route(pre: P2[], sheet: { put(x: number, y: number, z?: number, out?: T.Vector3): T.Vector3; size: number }, line: ReturnType<typeof pen>, { up = () => 0, lift = 1, post = [] }: { up?(x: number, z: number): number; lift?: number; /** Where it goes after the last letter. */ post?: P2[] } = {}) {
  const way: Step[] = [], add = (x: number, z: number, h: number, on: boolean) => { const l = way[way.length - 1]; way.push({ x, z, up: h, on, d: l ? l.d + Math.hypot(x - l.x, z - l.z, (h - l.up) * 0.5) : 0 }) }, p = V()
  if (pre.length) { const c = new T.CatmullRomCurve3(pre.map(([x, z]) => V(x, 0, z)), false, 'centripetal'), n = Math.round(c.getLength() / 0.04); for (let i = 0; i < n; i++) { const v = c.getPointAt(i / n); add(v.x, v.z, up(v.x, v.z), true) } }
  line.at(0, p); { const v = sheet.put(p.x, p.y); add(v.x, v.z, 0, true) } const T0 = way[way.length - 1].d
  for (let i = 1, n = Math.round((line.long * sheet.size) / 0.025); i <= n; i++) { const d = (i / n) * line.long; line.at(d, p); const h = p.z * lift; sheet.put(p.x, p.y, 0, p); add(p.x, p.z, h * sheet.size, line.down(d)) }
  const T1 = way[way.length - 1].d; if (post.length) { const l = way[way.length - 1], c = new T.CatmullRomCurve3([[l.x, l.z] as P2, ...post].map(([x, z]) => V(x, 0, z)), false, 'centripetal'), n = Math.round(c.getLength() / 0.03); for (let i = 1; i <= n; i++) { const v = c.getPointAt(i / n); add(v.x, v.z, 0, true) } }
  const at = (d: number): Step => { let lo = 0, hi = way.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (way[m].d <= d) lo = m; else hi = m } const a = way[lo], b = way[hi], k = Math.min(1, Math.max(0, (d - a.d) / (b.d - a.d || 1))); return { x: lerp(a.x, b.x, k), z: lerp(a.z, b.z, k), up: lerp(a.up, b.up, k), on: a.on, d } }
  return { way, at, T0, T1, LONG: way[way.length - 1].d }
}
/** How far a spot is from a line of points. */
export const beside = (line: P2[], x: number, z: number) => { let m = 9; for (let i = 1; i < line.length; i++) { const [ax, az] = line[i - 1], dx = line[i][0] - ax, dz = line[i][1] - az, k = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); m = Math.min(m, Math.hypot(x - ax - k * dx, z - az - k * dz)) } return m }

/** Puts an arm out so that the hand is at `to`, seen from the doll. */
export function grip(arm: T.Object3D, to: T.Vector3) { const d = to.clone().sub(arm.position), n = d.length(); arm.quaternion.setFromUnitVectors(DOWN, d.normalize()); arm.scale.set(1, Math.min(2.2, Math.max(0.5, n / 0.185)), 1) }
const DOWN = new T.Vector3(0, -1, 0)
