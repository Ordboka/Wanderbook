// What the celebrations in shows/ share: the county itself as an actor (its ground, trees and houses can take another colour, sink a little or step aside), a clear sea and sky, people in winter clothes, and arms that reach.
import * as T from 'three'
import { paint } from '@/engine/bake'
import type { Kit } from '@/engine/kit'
import type { Stagehand } from '@/engine/party'
import type { Stroke } from '@/engine/letters'
import { V, away, pace, pen } from '@/engine/stagecraft'
import { doll, limb, type Dress } from '../more-romsdal/parts'
import { homes, surface } from './ground'

/** Clouds and the eagle wait, and so does everything alive in the boxes between these corners: ferries, sights, the pages in here. */
export function clear({ root, doors }: Stagehand, ...boxes: [x0: number, z0: number, x1: number, z1: number][]) {
  const pages = new Set<T.Object3D>(doors.map((d) => d.group))
  for (const o of root.parent?.children ?? []) if (o !== root && (o.userData.live || pages.has(o))) away(root, o, () => o.position.y > 2.6 || boxes.some(([x0, z0, x1, z1]) => o.position.x > x0 && o.position.x < x1 && o.position.z > z0 && o.position.z < z1))
}

/** What a corner of the map belongs to. */
const GROUND = 0, TREE = 1, HOUSE = 3, OTHER = 4
/** The map has been melted into one mesh. This finds the ground, the trees and the houses in it again: `ground` is exactly what you see. */
export function county({ kit, root }: Pick<Stagehand, 'kit' | 'root'>) {
  const world = root.parent!, all: T.Mesh[] = [], panes: T.Mesh[] = []
  const visit = (o: T.Object3D) => { if (o === root) return; if (o instanceof T.Mesh && !(o instanceof T.InstancedMesh)) { const m = o.material; if (m === paint) all.push(o); else if ((m === kit.window || m === kit.windowOff) && o.parent === world) panes.push(o) } o.children.forEach(visit) }
  visit(world)
  const map = all.filter((m) => m.parent === world).sort((a, b) => b.geometry.attributes.position.count - a.geometry.attributes.position.count)[0]
  // A new thing begins where the index never looks back again. The longest run of loose triangles is the ground, with the rock of the island below it.
  const parts = (g: T.BufferGeometry) => { const ix = g.index!.array, n = ix.length, least = new Uint32Array(n + 1); least[n] = 1e9; for (let i = n - 1; i >= 0; i--) least[i] = Math.min(least[i + 1], ix[i]); const out: [number, number][] = []; let from = 0, top = 0; for (let i = 0; i < n; i += 3) { if (i && least[i] > top) { out.push([from, top]); from = least[i] } top = Math.max(top, ix[i], ix[i + 1], ix[i + 2]) } out.push([from, top]); return out }
  const list = parts(map.geometry), runs: [number, number][] = []
  list.forEach(([a, b], i) => { if (b - a !== 2) return; const r = runs[runs.length - 1]; if (r && r[1] === i - 1) r[1] = i; else runs.push([i, i]) })
  const land = runs.reduce((a, b) => (b[1] - b[0] > a[1] - a[0] ? b : a)), tri: number[] = [], near = (x: number, z: number) => homes.find((h) => Math.hypot(h.x - x, h.z - z) < 0.24)
  const mark = (g: T.BufferGeometry, some: [number, number][], ground = false) => {
    const p = g.attributes.position, at = p.array, home = new Float32Array(p.count * 4).fill(-1)
    some.forEach(([a, b], i) => {
      let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (let k = a * 3; k <= b * 3; k += 3) { const u = at[k], v = at[k + 1], w = at[k + 2]; if (u < x0) x0 = u; if (u > x1) x1 = u; if (v < y0) y0 = v; if (w < z0) z0 = w; if (w > z1) z1 = w }
      let x = (x0 + x1) / 2, z = (z0 + z1) / 2, kind = OTHER, h: (typeof homes)[number] | undefined
      if (ground && i >= land[0] && i <= land[1]) { kind = GROUND; if (y0 > -0.9) for (let k = a * 3; k < b * 3 + 3; k++) tri.push(at[k]) }
      else if (x1 - x0 > 0.8 || z1 - z0 > 0.8) kind = OTHER
      else if ((h = near(x, z))) { kind = HOUSE; x = h.x; z = h.z } else kind = TREE
      for (let k = a * 4; k <= b * 4; k += 4) { home[k] = x; home[k + 1] = z; home[k + 2] = kind }
    })
    g.setAttribute('home', new T.BufferAttribute(home, 4))
  }
  mark(map.geometry, list, true); for (const m of panes) mark(m.geometry, parts(m.geometry))
  const ground = surface(new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(tri, 3)))), own = [map, ...panes]
  /** Trees and houses for which `yes` is true go into the ground when `apart` in the shader is 1. */
  const aside = (yes: (x: number, z: number, kind: number) => boolean) => { for (const m of own) { const h = m.geometry.attributes.home as T.BufferAttribute; for (let v = 0; v < h.count; v++) { const k = h.getZ(v); h.setW(v, (k === TREE || k === HOUSE) && yes(h.getX(v), h.getY(v), k) ? 1 : -1) } h.needsUpdate = true } }
  return { map, all, panes, own, ground, aside }
}
type County = ReturnType<typeof county>

/** While the show is on, everything painted on the map also goes through this: `w` is where it is, `up` how flat it lies, and `home` what it belongs to (x, z, kind, and 1 if it steps aside). `shape` may move `w`; `color` may change `c` and add `glow`. The `bed` and `apart` of `bedding` are done here. */
export function repaint({ root }: Stagehand, { map, all, panes, own }: County, key: string, given: Record<string, T.IUniform>, { head = '', shape = '', color = '' }: { head?: string; shape?: string; color?: string } = {}) {
  const uniforms = { there: { value: 0 }, apart: { value: 0 }, bed: { value: chart(() => 0.5, 4, 4) as T.Texture }, ...given }, HEAD = `uniform sampler2D bed;uniform float there,apart;vec2 uvOf(vec2 a){return a*vec2(1./56.,1./40.)+.5;}\n${head}`
  const hook = (m: T.Material, body: string, has: boolean, id: string) => {
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, uniforms)
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${has ? 'attribute vec4 home;' : 'const vec4 home=vec4(0.,0.,4.,-1.);'}varying vec3 vW;varying vec4 vHome;\n${HEAD}`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>\nvec3 w=(modelMatrix*vec4(position,1.)).xyz,w0=w;vHome=home;{vec2 at=home.z==0.||home.z==4.?w.xz:home.xy;w.y+=(texture2D(bed,uvOf(at)).r-.5)*2.*there;if(home.w>.5)w.y-=1.2*apart;}${shape}vW=w;transformed+=(inverse(modelMatrix)*vec4(w-w0,0.)).xyz;`)
      if (body) s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW;varying vec4 vHome;\n${HEAD}`)
        .replace('#include <color_fragment>', `#include <color_fragment>\nvec3 w=vW,c=diffuseColor.rgb,glow=vec3(0.);float up=abs(normalize(cross(dFdx(w),dFdy(w))).y);vec4 home=vec4(vHome.xy,floor(vHome.z+.5),vHome.w);{${body}}diffuseColor.rgb=c;`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=glow;')
    }
    m.customProgramCacheKey = () => key + id + has; return m
  }
  const kinds = [true, false].map((has) => ({ skin: hook(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.86 }), color, has, 'skin'), depth: hook(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }), '', has, 'depth') }))
  const swap = (m: T.Mesh, mine: (was: T.Material) => T.Material, depth: T.Material) => {
    let was = m.material; Object.defineProperty(m, 'material', { configurable: true, get: () => (root.visible ? mine(was as T.Material) : was), set: (v) => { was = v } })
    Object.defineProperty(m, 'customDepthMaterial', { configurable: true, get: () => (root.visible ? depth : undefined), set: () => {} })
  }
  if (color) for (const m of all) { const k = kinds[m === map ? 0 : 1]; swap(m, () => k.skin, k.depth) } else swap(map, () => kinds[0].skin, kinds[0].depth)
  // The windows are lit or not as the night has it; they only have to move along with their houses.
  const glass = new Map<T.Material, T.Material>(); for (const m of panes) if (own.includes(m)) swap(m, (w) => { let g = glass.get(w); if (!g) { g = hook(w.clone(), '', true, 'pane'); glass.set(w, g) } return g }, kinds[0].depth)
  return uniforms
}
/** A picture of the whole map for a shader: read it at `uvOf(w.xz)`. */
export function chart(value: (x: number, z: number) => number, wide = 560, deep = 400) {
  const data = new Uint8Array(wide * deep); for (let j = 0; j < deep; j++) for (let i = 0; i < wide; i++) data[j * wide + i] = Math.round(255 * Math.min(1, Math.max(0, value(((i + 0.5) / wide - 0.5) * 56, ((j + 0.5) / deep - 0.5) * 40))))
  const t = new T.DataTexture(data, wide, deep, T.RedFormat); t.magFilter = t.minFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t
}
/** How far a spot is from some dots [x, z]; 0.8 is as far as it looks. */
export function reachOf(dots: [number, number][]) {
  const cell = 0.8, grid = new Map<number, [number, number][]>(), key = (i: number, j: number) => i * 1000 + j
  for (const d of dots) { const k = key(Math.floor(d[0] / cell), Math.floor(d[1] / cell)), l = grid.get(k); if (l) l.push(d); else grid.set(k, [d]) }
  return (x: number, z: number) => { let far = cell; const i = Math.floor(x / cell), j = Math.floor(z / cell); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const d of grid.get(key(i + a, j + b)) ?? []) far = Math.min(far, Math.hypot(d[0] - x, d[1] - z)); return far }
}
/** Lays a softer bed under something on the hills: `bed` is for `repaint`, `floor` what to stand on afterwards. `lawns` are laid flat at a height. */
export function bedding(ground: (x: number, z: number) => number, reach: (x: number, z: number) => number, much = 0.85, inner = 0.3, outer = 0.72, lawns: [x: number, z: number, r: number, y: number][] = []) {
  const calm = (x: number, z: number) => { let sum = 0; for (let i = 0; i < 14; i++) sum += Math.max(0, ground(x + Math.cos(i * 2.4) * 0.32 * Math.sqrt(i), z + Math.sin(i * 2.4) * 0.32 * Math.sqrt(i))); return sum / 14 }
  const lift = (x: number, z: number) => { const far = reach(x, z); if (far >= outer && !lawns.some(([a, b, r]) => Math.hypot(x - a, z - b) < r + 0.5)) return 0; const y = ground(x, z); if (y < 0.03) return 0; for (const [a, b, r, to] of lawns) { const d = Math.hypot(x - a, z - b); if (d < r + 0.5) { const k = Math.min(1, (r + 0.5 - d) / 0.5); return k * k * (3 - 2 * k) * (to - y) } } if (far >= outer) return 0; const k = Math.min(1, (outer - far) / (outer - inner)); return much * k * k * (3 - 2 * k) * (calm(x, z) - y) }
  return { bed: { value: chart((x, z) => 0.5 + lift(x, z) / 2) as T.Texture }, floor: (x: number, z: number) => Math.max(0, ground(x, z)) + lift(x, z) }
}

/** Somebody with two arms. Faces +z. */
export function hand(kit: Kit, p: T.Object3D, coat: string, dress: Dress = {}, size = 1) { const g = doll(kit, p, coat, dress), arms = [-1, 1].map((s) => limb(kit, g, coat, s)); g.scale.setScalar(size); return { g, arms } }
const DOWN = V(0, -1, 0)
/** Stretches an arm so that the hand is at `to`, seen from the doll. */
export function grip(arm: T.Object3D, to: T.Vector3) { const d = to.clone().sub(arm.position), n = d.length(); arm.quaternion.setFromUnitVectors(DOWN, d.normalize()); arm.scale.set(1, Math.min(2, Math.max(0.5, n / 0.185)), 1) }
/** Turns something that faces +z towards a spot. */
export const face = (o: T.Object3D, x: number, z: number) => { o.rotation.y = Math.atan2(x - o.position.x, z - o.position.z) }
export const show = (o: T.Object3D, k: number, size = 1) => { o.visible = k > 0.01; o.scale.setScalar(Math.max(0.01, k * size)) }

/** A pen over some strokes that starts at `from` and is done at `to`, and when it passes a spot. */
export function writer(strokes: Stroke[], from: number, to: number, lift = 0.2) {
  const p = pen(strokes, lift), far = (t: number) => pace(t, from, to, 0.06) * p.long
  return { ...p, far, when(d: number) { let a = from, b = to; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (far(m) < d) a = m; else b = m } return (a + b) / 2 } }
}
export { V }
