// What the celebrations of the county share: the name, room for it, and the county itself as an actor: its forest and houses step aside, its ground and its lakes can change.
import * as T from 'three'
import { paint } from '@/engine/bake'
import type { Kit } from '@/engine/kit'
import { arc, dots, type Stroke, type spell } from '@/engine/letters'
import type { Shot, Stagehand } from '@/engine/party'
import { away } from '@/engine/stagecraft'
import { doll, limb, type Dress } from '@/locations/norway/more-romsdal/parts'
import { ground } from './ground'

export const NAME = 'VÄRMLAND'
export const floor = (x: number, z: number) => Math.max(0.1, ground().floor(x, z))
/** A D that ends at the bottom right, on its way down and out. */
export const OPEN_D: NonNullable<Parameters<typeof spell>[2]> = { D: [0.68, (p) => [arc(arc(p(), 0.24, 0.5, 0.44, 0.5, -52, -90).lineTo(0, 0).lineTo(0, 1).lineTo(0.24, 1) as T.Path, 0.24, 0.5, 0.44, 0.5, 90, -48)]] }

/** Everyday traffic stays out of this rectangle while the show is on, and the clouds and the scene's own geese stay out of the picture. */
export function quiet({ root }: Stagehand, x0: number, x1: number, z0: number, z1: number, ...stay: T.Object3D[]) {
  for (const o of root.parent?.children ?? []) if (o !== root && o.userData.live && !stay.includes(o)) away(root, o, () => { const { x, y, z } = o.position; return y > 5 || 'flap' in o || (x > x0 && x < x1 && z > z0 && z < z1) })
}
/** Points of the strokes in the order they are written, each with how far the pen is then. */
export const along = (strokes: Stroke[], starts: number[], gap: number) => strokes.flatMap((s, i) => dots([s], gap).map((d, k, all) => ({ ...d, at: starts[i] + ((k + 0.5) / all.length) * s.long })))
/** From where to where each letter goes, in letters. */
export const spans = (strokes: Stroke[]) => { const out: [number, number][] = []; for (const s of strokes) for (let i = 0; i <= 12; i++) { const { x } = s.at(i / 12), o = (out[s.letter] ??= [x, x]); o[0] = Math.min(o[0], x); o[1] = Math.max(o[1], x) } return out }

/** Somebody with arms: `arms[0]` is on the left as they see it from outside. */
export function worker(kit: Kit, p: T.Object3D, coat: string, dress: Dress = {}, size = 0.62) { const g = doll(kit, p, coat, dress), arms = [-1, 1].map((s) => limb(kit, g, coat, s)); g.scale.setScalar(size); return Object.assign(g, { arms }) }

/** A phone is narrow, so the pictures with the whole name in them are taken from further away. */
export const phone = (shots: Shot[], from = 0.17, more = 1.1): Shot[] => (typeof innerWidth !== 'undefined' && innerWidth / innerHeight < 0.8 ? shots.map((s) => ((s.near ?? 1) > from ? { ...s, near: s.near! * more } : s)) : shots)

// ---------- the county as an actor ----------
/** What a corner of the map belongs to. */
export const GROUND = 0, TREE = 1, HOUSE = 2, OTHER = 4
const WOOD = ['#26543f', '#2f6148', '#1f4a38', '#3a6a45', '#6b4a35', '#f2efe6', '#4a4440', '#f0b92e', '#e8a528', '#f3c948', '#d98f2a', '#d9622b']
/** The map has been melted into one mesh. This finds its trees and buildings again, and says for every corner what it belongs to (x, z, kind). */
export function county({ root, kit }: Stagehand) {
  const world = root.parent!, meshes = world.children.filter((o): o is T.Mesh => o instanceof T.Mesh && !(o instanceof T.InstancedMesh)), size = (m: T.Mesh) => m.geometry.attributes.position.count, land = ground()
  const map = meshes.filter((m) => m.material === paint || m.geometry.attributes.home).sort((a, b) => size(b) - size(a))[0], panes = meshes.filter((m) => m !== map && (m.material === kit.window || m.material === kit.windowOff || m.geometry.attributes.home))
  // A new thing begins where the index never looks back again.
  const parts = (g: T.BufferGeometry) => { const ix = g.index!.array, n = ix.length, least = new Uint32Array(n + 1); least[n] = 4e9; for (let i = n - 1; i >= 0; i--) least[i] = Math.min(least[i + 1], ix[i]); const out: [number, number][] = []; let from = 0, top = 0; for (let i = 0; i < n; i += 3) { if (i && least[i] > top) { out.push([from, top]); from = least[i] } top = Math.max(top, ix[i], ix[i + 1], ix[i + 2]) } out.push([from, top]); return out }
  const wood = WOOD.map((c) => new T.Color(c)), works: { x: number; z: number }[] = []; let tree = { x: 99, z: 99 }
  // Churches, ironworks and piles of timber are built in one go, so one building is what is close to its first piece.
  const near = (x: number, z: number) => land.homes.find((h) => Math.hypot(h.x - x, h.z - z) < 0.36), big = (x: number, z: number) => works.find((h) => Math.hypot(h.x - x, h.z - z) < 0.55)
  const marks = (m: T.Mesh, glass: boolean) => {
    const p = m.geometry.attributes.position, col = m.geometry.attributes.color, home = new Float32Array(p.count * 4), leafy = (v: number) => wood.some((c) => Math.abs(col.getX(v) - c.r) + Math.abs(col.getY(v) - c.g) + Math.abs(col.getZ(v) - c.b) < 0.02)
    for (const [a, b] of parts(m.geometry)) {
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let v = a; v <= b; v++) { const x = p.getX(v), z = p.getZ(v); x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z) }
      const x = (x0 + x1) / 2, z = (z0 + z1) / 2, wide = Math.max(x1 - x0, z1 - z0); let of: [number, number, number], h: { x: number; z: number } | undefined
      if (b - a === 2 && !glass) of = [x, z, [a, a + 1, b].every((v) => Math.abs(p.getY(v) - land.floor(p.getX(v), p.getZ(v))) < 0.02) ? GROUND : (h = wide < 0.6 ? near(x, z) : undefined) && Math.max(p.getY(a), p.getY(b)) > land.floor(x, z) + 0.05 ? HOUSE : OTHER]
      else if (wide > 0.95) of = [x, z, OTHER]
      else if ((h = near(x, z))) of = [h.x, h.z, HOUSE]
      else if (!glass && leafy(a)) { if (Math.hypot(tree.x - x, tree.z - z) > 0.13) tree = { x, z }; of = [tree.x, tree.z, TREE] }
      else { h = big(x, z); if (!h) works.push((h = { x, z })); of = [h.x, h.z, HOUSE] }
      if (of[2] === HOUSE && h) of = [h.x, h.z, HOUSE]
      for (let v = a; v <= b; v++) home.set([...of, -1], v * 4)
    }
    m.geometry.setAttribute('home', new T.BufferAttribute(home, 4)); return m
  }
  if (!map.geometry.attributes.home) { marks(map, false); panes.forEach((m) => marks(m, true)) }
  /** Whatever stands where `at` gives a number of seconds goes into the ground at that second. */
  const aside = (at: (x: number, z: number, kind: number) => number) => { const known = new Map<string, number>(); return [map, ...panes].map((m) => { const h = m.geometry.attributes.home, w = new Float32Array(h.count); for (let v = 0; v < h.count; v++) { const kind = h.getZ(v), k = `${h.getX(v)},${h.getY(v)}`; if (kind === GROUND || kind === OTHER) { w[v] = -1; continue } let when = known.get(k); if (when === undefined) known.set(k, (when = at(h.getX(v), h.getY(v), kind))); w[v] = when } return w }) }
  return { map, panes, aside }
}
export type County = ReturnType<typeof county>
let shows = 0
/** While the show is on, the real map goes through this: `w` is where a corner is, `kind` what it belongs to and `up` how level it is. `color` may change `c`. `gone` is what `aside` gave, and `clock` the time of the show. With `everything` the sights are painted as well. */
export function repaint({ root }: Stagehand, { map, panes }: County, clock: { value: number }, { uniforms = {}, head = '', color = '', gone, everything = false }: { uniforms?: Record<string, T.IUniform>; head?: string; color?: string; gone?: Float32Array[]; everything?: boolean }) {
  const id = `varmland ${shows++}`, sink = `leave${shows}`, noise = 'float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}'
  const hook = (m: T.Material, body: string, part: string, mine = true) => {
    const falls = gone && mine
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, uniforms, { clock })
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${mine ? 'attribute vec4 home;' : 'const vec4 home=vec4(0.,0.,5.,-1.);'}${falls ? `attribute float ${sink};` : ''}uniform float clock;varying vec3 vW;varying vec4 vHome;`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvHome=home;vW=(modelMatrix*vec4(position,1.)).xyz;${falls ? `if(${sink}>=0.){float k=clamp((clock-${sink})/.45,0.,1.);transformed.y-=1.6*k*k;}` : ''}`)
      if (body) s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform float clock;varying vec3 vW;varying vec4 vHome;\n${noise}\n${head}`).replace('#include <color_fragment>', `#include <color_fragment>\nvec3 w=vW,c=diffuseColor.rgb;float kind=floor(vHome.z+.5),up=abs(normalize(cross(dFdx(vW),dFdy(vW))).y);{${body}}diffuseColor.rgb=c;`)
    }
    m.customProgramCacheKey = () => id + part; return m
  }
  const skin = hook(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.86 }), color, 'skin'), depth = hook(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }), '', 'depth')
  // Several shows may have been built for one visitor, so each asks whoever was there before.
  const swap = (m: T.Mesh, mine: (was: T.Material) => T.Material) => { const old = Object.getOwnPropertyDescriptor(m, 'material')!, was = () => (old.get ? old.get.call(m) : old.value) as T.Material, own = mine(was()); let set: T.Material | undefined; Object.defineProperty(m, 'material', { configurable: true, get: () => (root.visible ? own : (set ?? was())), set: (v) => { set = v } }) }
  for (const [i, m] of [map, ...panes].entries()) {
    if (gone) m.geometry.setAttribute(sink, new T.BufferAttribute(gone[i], 1))
    if (i && !gone) continue
    swap(m, (was) => (i ? hook((was as T.MeshStandardMaterial).clone(), '', `pane${i}`) : skin))
    if (gone) { const od = Object.getOwnPropertyDescriptor(m, 'customDepthMaterial'); Object.defineProperty(m, 'customDepthMaterial', { configurable: true, get: () => (root.visible ? depth : od?.get?.call(m)), set: () => {} }) }
  }
  if (everything) { const same = hook(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.86 }), color, 'rest', false), visit = (o: T.Object3D) => { if (o === root) return; if (o instanceof T.Mesh && o !== map && !(o instanceof T.InstancedMesh) && o.material === paint) swap(o, () => same); o.children.forEach(visit) }; visit(root.parent!) }
}
/** Every lake and river of the map in another material while the show is on. */
export function freeze({ root }: Stagehand, ice: T.Material) { root.parent!.traverse((o) => { if (!(o instanceof T.Mesh) || !(o.material as T.Material).userData?.water) return; const old = Object.getOwnPropertyDescriptor(o, 'material')!, was = () => (old.get ? old.get.call(o) : old.value) as T.Material; let set: T.Material | undefined; Object.defineProperty(o, 'material', { configurable: true, get: () => (root.visible ? ice : (set ?? was())), set: (v) => { set = v } }) }) }
/** How far a spot is from these points, and which number the nearest one carries. Further than `cell` away does not count. */
export function reach(points: [x: number, z: number, at: number][], cell = 0.7) {
  const grid = new Map<number, typeof points>(), key = (i: number, j: number) => i * 1000 + j
  for (const d of points) { const k = key(Math.floor(d[0] / cell), Math.floor(d[1] / cell)), l = grid.get(k); if (l) l.push(d); else grid.set(k, [d]) }
  return (x: number, z: number) => { let far = cell, at = -1; const i = Math.floor(x / cell), j = Math.floor(z / cell); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const d of grid.get(key(i + a, j + b)) ?? []) { const e = Math.hypot(d[0] - x, d[1] - z); if (e < far) { far = e; at = d[2] } } return { far, at } }
}
/** The strokes as points on the map, each with a number. */
export const spread = (strokes: Stroke[], put: (x: number, y: number) => T.Vector3, at: (stroke: number, k: number) => number) => strokes.flatMap((s, i) => { const n = Math.ceil(s.long / 0.05); return Array.from({ length: n + 1 }, (_, k): [number, number, number] => { const a = s.at(k / n), p = put(a.x, a.y); return [p.x, p.z, at(i, k / n)] }) })

let soft: T.Texture | undefined
/** A ball of fog that always faces the audience. */
export function fog(p: T.Object3D, size: number, color = '#fbf6ee') {
  if (!soft) { const n = 64, data = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) { const u = (i % n) / 31.5 - 1, v = Math.floor(i / n) / 31.5 - 1, k = Math.max(0, 1 - Math.hypot(u, v)); data.set([255, 255, 255, 255 * Math.min(1, k * 1.5) ** 1.6 * (0.86 + 0.14 * Math.sin(u * 7 + 2 * Math.sin(v * 5)))], i * 4) } soft = new T.DataTexture(data, n, n); soft.magFilter = T.LinearFilter; soft.needsUpdate = true }
  const m = new T.SpriteMaterial({ map: soft, color, transparent: true, depthWrite: false, opacity: 0 }), s = new T.Sprite(m); s.scale.set(size, size * 0.72, 1); s.userData.live = true; p.add(s)
  return { s, show(k: number) { s.visible = k > 0.01; m.opacity = k } }
}
