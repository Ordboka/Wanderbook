// What the celebrations of Telemark share: the county itself as an actor (its hills, trees, houses and lakes can take another colour, move or step aside), and the name on the real ground.
import * as T from 'three'
import { paint } from '@/engine/bake'
import { eyeOf, ink, seen } from '@/engine/landscape'
import { spell } from '@/engine/letters'
import type { Shot, Stagehand } from '@/engine/party'
import { away } from '@/engine/stagecraft'

export const NAME = 'TELEMARK'
/** The view in which the whole name is there: over the middle of the county, from the sea side. */
export const WIDE: Omit<Shot, 'at'> & { target: [number, number, number] } = { turn: 0, pitch: 50, near: 0.39, target: [0.6, 0.3, 3] }
/** Clouds and geese wait, and so does whatever moves in the box between these corners. */
export function clear({ root }: Stagehand, [x0, z0, x1, z1]: [number, number, number, number] = [0, 0, 0, 0]) { for (const o of root.parent?.children ?? []) if (o !== root && o.userData.live) away(root, o, () => o.position.y > 2.8 || (o.position.x > x0 && o.position.x < x1 && o.position.z > z0 && o.position.z < z1)) }
/** The name on the hills in the middle, drawn so that it is straight from where the camera is, whatever lies in between. `put` is where a spot of it is, and in a shader `name(w)` is how far `w` is from the nearest stroke, in letters. */
export function sheet(stage: Stagehand, { ground }: County, { at: [cx, cz] = [0.6, 2.6], wide = 15, tall = 1.5 }: { at?: [number, number]; wide?: number; tall?: number } = {}) {
  const word = spell(NAME, stage), S = word.strokes, size = wide / word.wide, view = seen(ground, eyeOf(WIDE.target, WIDE.pitch!, WIDE.near!, 0, 62)), pic = ink(S, S.map(() => 0), word.wide, 1), f = (n: number) => n.toFixed(4)
  const put = (x: number, y: number, up = 0) => { const v = view(cx + x * size, cz - y * size * tall); v.y = Math.max(v.y, ground(v.x, v.z)) + up; return v }
  const spots = (gap: number) => S.flatMap((s) => { const n = Math.max(1, Math.round((s.long * size) / gap)); return Array.from({ length: n + 1 }, (_, k) => { const v = s.at(k / n); return { x: v.x, y: v.y, letter: s.letter, p: put(v.x, v.y) } }) }), all = spots(0.2)
  return {
    strokes: S, wide: word.wide, size, put, spots, ink: { value: pic.map }, near: (x: number, z: number) => all.reduce((m, { p }) => Math.min(m, Math.hypot(p.x - x, p.z - z)), 9),
    glsl: `uniform sampler2D ink;float name(vec3 at){vec2 q=${view.glsl},p=vec2(q.x-${f(cx)},${f(cz)}-q.y)/vec2(${f(size)},${f(size * tall)}),u=${pic.uv('p.x', 'p.y')};return u.x<0.||u.y<0.||u.x>1.||u.y>1.?9.:texture2D(ink,u).r;}\n`,
  }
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
/** The map has been melted into one mesh. This finds the land, the trees and the houses in it again: `ground` is what you see and stand on, lakes and all, and `homes` is where every tree and farm stands. */
export function county({ kit, root }: Pick<Stagehand, 'kit' | 'root'>) {
  const world = root.parent!, all: T.Mesh[] = [], panes: T.Mesh[] = [], waters: T.Mesh[] = []
  const visit = (o: T.Object3D) => { if (o === root) return; if (o instanceof T.Mesh && !(o instanceof T.InstancedMesh)) { const m = o.material; if (m === paint) all.push(o); else if ((m as T.Material).userData.water) waters.push(o); else if (m === kit.window || m === kit.windowOff) panes.push(o) } o.children.forEach(visit) }
  visit(world)
  const size = (m: T.Mesh) => m.geometry.attributes.position.count, map = all.filter((m) => m.parent === world).sort((a, b) => size(b) - size(a))[0], own = panes.filter((m) => m.parent === world)
  // A new thing begins where the index never looks back again. The longest run of loose triangles is the land, with the roads laid over it.
  const parts = (g: T.BufferGeometry) => { const ix = g.index!.array, n = ix.length, least = new Uint32Array(n + 1); least[n] = 4e9; for (let i = n - 1; i >= 0; i--) least[i] = Math.min(least[i + 1], ix[i]); const out: [number, number][] = []; let from = 0, top = 0; for (let i = 0; i < n; i += 3) { if (i && least[i] > top) { out.push([from, top]); from = least[i] } top = Math.max(top, ix[i], ix[i + 1], ix[i + 2]) } out.push([from, top]); return out }
  const g = map.geometry, pos = g.attributes.position, col = g.attributes.color, list = parts(g), run = { a: 0, b: -1 }; for (let i = 0, from = 0; i <= list.length; i++) if (i === list.length || list[i][1] - list[i][0] !== 2) { if (i - from > run.b - run.a + 1) { run.a = from; run.b = i - 1 } from = i + 1 }
  const c = new T.Color(), like = (v: number, hexes: string[]) => hexes.some((h) => { c.set(h); return Math.abs(col.getX(v) - c.r) + Math.abs(col.getY(v) - c.g) + Math.abs(col.getZ(v) - c.b) < 0.02 }), WAYS = ['#efe3c8', '#8f8a82', '#54505a', '#f3f8fb'], WOOD = ['#2f6148', '#3a6f4e', '#6b4a35', '#7a5a42', '#e8b23a', '#d98b33', '#f0c94e', '#c9702f', '#f3eee4']
  // Whatever touches belongs together: a farm with its barn, a tree with its trunk.
  const n = list.length, box = new Float32Array(n * 6), up = Int32Array.from({ length: n }, (_, i) => i), top = (i: number): number => { while (up[i] !== i) i = up[i] = up[up[i]]; return i }, cells = new Map<number, number[]>(), home = new Float32Array(pos.count * 4), tri: number[] = [], kind = new Uint8Array(n)
  const raw = pos.array
  list.forEach(([a, b], i) => { const o = i * 6; box.set([1e9, 1e9, 1e9, -1e9, -1e9, -1e9], o); for (let v = a; v <= b; v++) for (let k = 0; k < 3; k++) { const q = raw[v * 3 + k]; if (q < box[o + k]) box[o + k] = q; if (q > box[o + 3 + k]) box[o + 3 + k] = q }
    kind[i] = i >= run.a && i <= run.b ? (like(a, WAYS) ? OTHER : LAND) : Math.max(box[o + 3] - box[o], box[o + 5] - box[o + 2]) > 1.3 ? OTHER : like(a, WOOD) ? TREE : HOUSE; if (kind[i] === LAND) { for (let v = a; v <= b; v++) tri.push(pos.getX(v), pos.getY(v), pos.getZ(v)); return } if (kind[i] === OTHER) return
    for (let x = Math.floor(box[o] / 0.5); x <= box[o + 3] / 0.5; x++) for (let z = Math.floor(box[o + 2] / 0.5); z <= box[o + 5] / 0.5; z++) { const key = x * 4096 + z, l = cells.get(key) ?? []; if (!l.length) cells.set(key, l); for (const j of l) if (kind[j] === kind[i] && [0, 1, 2].every((k) => box[o + k] < box[j * 6 + 3 + k] + 0.004 && box[j * 6 + k] < box[o + 3 + k] + 0.004)) up[top(i)] = top(j); l.push(i) } })
  const whole = new Map<number, number[]>(); list.forEach((_, i) => { if (kind[i] === LAND || kind[i] === OTHER) return; const r = top(i), w = whole.get(r) ?? [1e9, 1e9, -1e9, -1e9]; whole.set(r, [Math.min(w[0], box[i * 6]), Math.min(w[1], box[i * 6 + 2]), Math.max(w[2], box[i * 6 + 3]), Math.max(w[3], box[i * 6 + 5])]) })
  const homes: Home[] = [], at = new Map<number, Home>(); for (const [r, [x0, z0, x1, z1]] of whole) { const h = { x: (x0 + x1) / 2, z: (z0 + z1) / 2, kind: kind[r] === HOUSE && Math.max(x1 - x0, z1 - z0) > 2.2 ? OTHER : kind[r] }; at.set(r, h); homes.push(h) }
  list.forEach(([a, b], i) => { const h = kind[i] === LAND || kind[i] === OTHER ? { x: (box[i * 6] + box[i * 6 + 3]) / 2, z: (box[i * 6 + 2] + box[i * 6 + 5]) / 2, kind: kind[i] } : at.get(top(i))!; for (let v = a; v <= b; v++) home.set([h.x, h.z, h.kind, -1], v * 4) })
  const block = (x: number, z: number) => Math.floor(x) * 4096 + Math.floor(z), stands = new Map<number, Home[]>(); for (const h of homes) if (h.kind !== OTHER) { const k = block(h.x, h.z); stands.set(k, [...(stands.get(k) ?? []), h]) }
  // A white wall can pass for a birch, so a window that has no house takes the tree it is in.
  const near = (x: number, z: number) => { let best: Home | undefined, far = 9; for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) for (const h of stands.get(block(x + i, z + j)) ?? []) { const d = Math.hypot(h.x - x, h.z - z), cost = d + (h.kind === HOUSE ? (d < 0.35 ? 0 : 1) : 0.5); if (d < (h.kind === HOUSE ? 1.1 : 0.35) && cost < far) { far = cost; best = h } } return best }
  for (const m of own) { const p = m.geometry.attributes.position, h4 = new Float32Array(p.count * 4); for (const [a, b] of parts(m.geometry)) { const x = (p.getX(a) + p.getX(b)) / 2, z = (p.getZ(a) + p.getZ(b)) / 2, h = near(x, z); for (let v = a; v <= b; v++) h4.set(h ? [h.x, h.z, h.kind, -1] : [x, z, OTHER, -1], v * 4) } m.geometry.setAttribute('home', new T.BufferAttribute(h4, 4)) }
  g.setAttribute('home', new T.BufferAttribute(home, 4))
  const dry = skin(tri), wet = skin(waters.flatMap((m) => { const { position: p } = m.geometry.attributes, ix = m.geometry.index, out: number[] = []; for (let i = 0; i < (ix ? ix.count : p.count); i++) { const v = ix ? ix.getX(i) : i; out.push(p.getX(v) + m.position.x, p.getY(v) + m.position.y, p.getZ(v) + m.position.z) } return m.parent === world && out.length < 2e5 ? out : [] })), ground = (x: number, z: number) => Math.max(0, dry(x, z), wet(x, z))
  /** Whatever stands where `when` gives a number gets that number, for the shader. */
  const aside = (when: (x: number, z: number, kind: number) => number) => { for (const m of [map, ...own]) { const h = m.geometry.attributes.home as T.BufferAttribute; let hx = NaN, hz = NaN, hk = -1, w = -1; for (let v = 0; v < h.count; v++) { const x = h.getX(v), z = h.getY(v), k = h.getZ(v); if (k === LAND || k === OTHER) { h.setW(v, -1); continue } if (x !== hx || z !== hz || k !== hk) { hx = x; hz = z; hk = k; w = when(x, z, k) } h.setW(v, w) } h.needsUpdate = true } }
  return { map, all, panes, own, waters, ground, homes, aside }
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
const NOISE = 'float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}vec2 uvOf(vec2 a){return a*vec2(1./56.,1./44.)+.5;}\n'
/** A picture of the whole map for a shader: read it at `uvOf(w.xz)`. */
export function chart(value: (x: number, z: number) => number, wide = 560, deep = 440) {
  const data = new Uint8Array(wide * deep); for (let j = 0; j < deep; j++) for (let i = 0; i < wide; i++) data[j * wide + i] = Math.round(255 * Math.min(1, Math.max(0, value(((i + 0.5) / wide - 0.5) * 56, ((j + 0.5) / deep - 0.5) * 44))))
  const t = new T.DataTexture(data, wide, deep, T.RedFormat); t.magFilter = t.minFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t
}
