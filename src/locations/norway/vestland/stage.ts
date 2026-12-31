// What the celebrations in shows/ share: a clear sea, the name in one line or two, and the county itself as an actor: its hills, trees, houses and windows can take another colour, light up or step aside.
import * as T from 'three'
import { paint } from '@/engine/bake'
import type { Stroke } from '@/engine/letters'
import type { Shot, Stagehand } from '@/engine/party'
import { away } from '@/engine/stagecraft'
import { surface } from './parts'

/** A phone opens this map with north up and is too narrow for the name in one line. */
export const isTall = () => typeof innerWidth !== 'undefined' && innerWidth / innerHeight < 0.8
export const spelt = (tall: boolean) => (tall ? 'VEST\nLAND' : 'VESTLAND')
/** Every show is seen from the sea. On a phone the opening view is a quarter turn away from there. `high` is `near` on a phone. */
export const seen = (tall: boolean, shots: (Shot & { high?: number })[]): Shot[] => shots.map(({ high, ...s }) => (tall ? { ...s, turn: (s.turn ?? 0) - 90, near: high ?? s.near } : s))
/** The islands outside the coast, the big ship, the clouds and the gulls make room. */
export function clear(stage: Stagehand, ...ids: string[]) {
  // The big ship is known by its size, which it gets on its first round.
  for (const o of [...(stage.root.parent?.children ?? [])]) if (o !== stage.root && o.userData.live) { if (o.position.y > 2.9) away(stage.root, o); else away(stage.root, o, () => o.scale.x === 0.62) }
  for (const id of ids) away(stage.root, stage.target(id))
}
export const ISLANDS = ['kinn', 'swords', 'telavag']


/** What a corner of the map belongs to. */
export const GROUND = 0, LEAF = 1, TRUNK = 2, HOUSE = 3, OTHER = 4, PINE = 5
export interface Home { x: number; z: number; kind: number }
/** The map has been melted into one mesh. This finds the ground, the trees and the houses in it again: `ground` is exactly what you see, `homes` is where every single thing stands. */
export function county({ kit, root }: Pick<Stagehand, 'kit' | 'root'>) {
  const world = root.parent!, all: T.Mesh[] = [], panes: T.Mesh[] = []
  const visit = (o: T.Object3D) => { if (o === root) return; if (o instanceof T.Mesh && !(o instanceof T.InstancedMesh)) { const m = o.material; if (m === paint) all.push(o); else if (m === kit.window || m === kit.windowOff) panes.push(o) } o.children.forEach(visit) }
  visit(world)
  const size = (m: T.Mesh) => m.geometry.attributes.position.count, map = all.filter((m) => m.parent === world).sort((a, b) => size(b) - size(a))[0], own = panes.filter((m) => m.parent === world)
  // A new thing begins where the index never looks back again. A run of loose triangles is ground, or the walls of a house.
  const parts = (g: T.BufferGeometry) => { const ix = g.index!.array, n = ix.length, least = new Uint32Array(n + 1); least[n] = 1e9; for (let i = n - 1; i >= 0; i--) least[i] = Math.min(least[i + 1], ix[i]); const out: [number, number][] = []; let from = 0, top = 0; for (let i = 0; i < n; i += 3) { if (i && least[i] > top) { out.push([from, top]); from = least[i] } top = Math.max(top, ix[i], ix[i + 1], ix[i + 2]) } out.push([from, top]); return out }
  const g = map.geometry, pos = g.attributes.position, col = g.attributes.color, list = parts(g), runs: [number, number][] = []
  list.forEach(([a, b], i) => { if (b - a !== 2) return; const r = runs[runs.length - 1]; if (r && r[1] === i - 1) r[1] = i; else runs.push([i, i]) })
  const land = runs.reduce((a, b) => (b[1] - b[0] > a[1] - a[0] ? b : a)), walls = new Set(runs.map((r) => r[0])), homes: Home[] = [], home = new Float32Array(pos.count * 4).fill(-1), tri: number[] = []
  const like = (v: number, hex: string) => { c.set(hex); return Math.abs(col.getX(v) - c.r) + Math.abs(col.getY(v) - c.g) + Math.abs(col.getZ(v) - c.b) < 0.02 }, c = new T.Color(); let house: Home | null = null
  list.forEach(([a, b], i) => {
    const box = [1e9, -1e9, 1e9, -1e9]; let low = 1e9; for (let v = a; v <= b; v++) { const x = pos.getX(v), z = pos.getZ(v); box[0] = Math.min(box[0], x); box[1] = Math.max(box[1], x); box[2] = Math.min(box[2], z); box[3] = Math.max(box[3], z); low = Math.min(low, pos.getY(v)) }
    const x = (box[0] + box[1]) / 2, z = (box[2] + box[3]) / 2, wide = Math.max(box[1] - box[0], box[3] - box[2]); let h: Home
    if (i >= land[0] && i <= land[1]) { h = { x, z, kind: GROUND }; if (low > -0.7) for (let v = a; v <= b; v++) tri.push(pos.getX(v), pos.getY(v), pos.getZ(v)) }
    else if (wide > 0.8) h = { x, z, kind: OTHER }
    else if (like(a, '#6fa653')) homes.push((h = { x, z, kind: LEAF })); else if (like(a, '#7a5a42')) h = { x, z, kind: TRUNK }; else if (like(a, '#2f6b4a') || like(a, '#6b4a35')) h = { x, z, kind: PINE }
    else { if (walls.has(i)) homes.push((house = { x, z, kind: HOUSE })); h = house && Math.hypot(house.x - x, house.z - z) < 0.4 ? house : { x, z, kind: OTHER } }
    for (let v = a; v <= b; v++) home.set([h.x, h.z, h.kind, -1], v * 4)
  })
  const stands = homes.filter((h) => h.kind === HOUSE), near = (x: number, z: number) => stands.reduce((a, b) => (Math.hypot(b.x - x, b.z - z) < Math.hypot(a.x - x, a.z - z) ? b : a))
  for (const m of own) { const p = m.geometry.attributes.position, h4 = new Float32Array(p.count * 4); for (const [a, b] of parts(m.geometry)) { const h = near((p.getX(a) + p.getX(b)) / 2, (p.getZ(a) + p.getZ(b)) / 2); for (let v = a; v <= b; v++) h4.set([h.x, h.z, HOUSE, -1], v * 4) } m.geometry.setAttribute('home', new T.BufferAttribute(h4, 4)) }
  g.setAttribute('home', new T.BufferAttribute(home, 4))
  const ground = surface(new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(tri, 3))))
  /** Whatever stands where `at` gives a number goes into the ground when `pen` in the shader gets there. */
  const aside = (at: (x: number, z: number, kind: number) => number) => { for (const m of [map, ...own]) { const h = m.geometry.attributes.home as T.BufferAttribute; for (let v = 0; v < h.count; v++) h.setW(v, h.getZ(v) === GROUND || h.getZ(v) === OTHER ? -1 : at(h.getX(v), h.getY(v), h.getZ(v))); h.needsUpdate = true } }
  return { map, all, panes, own, ground, homes, houses: stands, aside }
}
export type County = ReturnType<typeof county>

/** While the show is on, everything painted on the map also goes through this: `w` is where it is and `home` what it belongs to (x, z, kind, when it steps aside). `shape` may move `w`, `color` may change `c` and add `glow`, and `lamp` does the same for the windows. */
export function repaint({ root }: Stagehand, { map, all, panes, own }: County, key: string, uniforms: Record<string, T.IUniform>, { head = '', shape = '', color = '', lamp = '' }: { head?: string; shape?: string; color?: string; lamp?: string }) {
  const hook = (m: T.Material, body: string, has: boolean, id: string) => {
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, uniforms)
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${has ? 'attribute vec4 home;' : 'const vec4 home=vec4(0.,0.,4.,-1.);'}varying vec3 vW;varying vec4 vHome;\n${head}`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>\nvec3 w=(modelMatrix*vec4(position,1.)).xyz,w0=w;vHome=home;{${shape}}vW=w;transformed+=(inverse(modelMatrix)*vec4(w-w0,0.)).xyz;`)
      if (body) s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW;varying vec4 vHome;\n${head}`)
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
}
/** A picture of the whole map for a shader: read it at `w.xz*vec2(1./56.,1./40.)+.5`. */
export function chart(value: (x: number, z: number) => number, wide = 560, deep = 400) {
  const data = new Uint8Array(wide * deep); for (let j = 0; j < deep; j++) for (let i = 0; i < wide; i++) data[j * wide + i] = Math.round(255 * Math.min(1, Math.max(0, value(((i + 0.5) / wide - 0.5) * 56, ((j + 0.5) / deep - 0.5) * 40))))
  const t = new T.DataTexture(data, wide, deep, T.RedFormat); t.magFilter = t.minFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t
}
/** How far a spot is from the lines of a name that lies on the land, and how far the pen had come there. */
export function reachOf(strokes: Stroke[], starts: number[], put: (x: number, y: number) => T.Vector3) {
  const dots = strokes.flatMap((s, i) => { const n = Math.ceil(s.long / 0.03); return Array.from({ length: n + 1 }, (_, k) => { const a = s.at(k / n), p = put(a.x, a.y); return [p.x, p.z, starts[i] + (k / n) * s.long] }) }), cell = 0.7, grid = new Map<number, number[][]>(), key = (i: number, j: number) => i * 1000 + j
  for (const d of dots) { const k = key(Math.floor(d[0] / cell), Math.floor(d[1] / cell)), l = grid.get(k); if (l) l.push(d); else grid.set(k, [d]) }
  return (x: number, z: number) => { let far = cell, at = 0; const i = Math.floor(x / cell), j = Math.floor(z / cell); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const d of grid.get(key(i + a, j + b)) ?? []) { const e = Math.hypot(d[0] - x, d[1] - z); if (e < far) { far = e; at = d[2] } } return { far, at } }
}

/** Lays a softer bed under a name on the hills: `bed` is how much every spot rises or sinks (for the shader: `(read - .5) * 2.`), `floor` what to stand on afterwards. `lawns` are laid flat at a height. */
export function bedding(ground: (x: number, z: number) => number, reach: (x: number, z: number) => { far: number }, much = 0.75, inner = 0.3, outer = 0.68, lawns: [x: number, z: number, r: number, y: number][] = []) {
  const calm = (x: number, z: number) => { let sum = 0; for (let i = 0; i < 12; i++) sum += Math.max(0, ground(x + Math.cos(i * 2.4) * 0.3 * Math.sqrt(i), z + Math.sin(i * 2.4) * 0.3 * Math.sqrt(i))); return sum / 12 }
  const lift = (x: number, z: number) => { for (const [a, b, r, y] of lawns) { const d = Math.hypot(x - a, z - b); if (d < r + 0.6) { const k = Math.min(1, (r + 0.6 - d) / 0.6), h = ground(x, z); return h < 0.03 ? 0 : k * k * (3 - 2 * k) * (y - h) } } const { far } = reach(x, z); if (far >= outer) return 0; const k = Math.min(1, (outer - far) / (outer - inner)), y = ground(x, z); return y < 0.03 ? 0 : much * k * k * (3 - 2 * k) * (calm(x, z) - y) }
  return { bed: { value: chart((x, z) => 0.5 + lift(x, z) / 2) }, floor: (x: number, z: number) => Math.max(0.02, ground(x, z)) + lift(x, z) }
}
