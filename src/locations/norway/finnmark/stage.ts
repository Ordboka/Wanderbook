// What the celebrations waiting in shows/ share: the name, a clear view, and the county itself as an actor: what is painted on the map can take another colour, light up or step aside.
import * as T from 'three'
import { paint } from '@/engine/bake'
import type { Stroke } from '@/engine/letters'
import type { Stagehand } from '@/engine/party'
import { V, away } from '@/engine/stagecraft'
import { surface } from './ground'

export const NAME = 'FINNMARK'
/** Clouds, gulls and the small plane go elsewhere: they would drift right through the show. So does whatever is where `also` says. */
export function clear({ root }: Stagehand, also: (p: T.Vector3) => boolean = () => false) { for (const o of root.parent?.children ?? []) if (o !== root && o.userData.live && !o.userData.door) away(root, o, () => o.position.y > 1.2 || also(o.position)) }
type Level = (x: number, z: number) => number
/** The highest the ground gets close by. */
export const over = (floor: Level, up = 0.08, r = 0.35): Level => (x, z) => up + Math.max(0, floor(x, z), floor(x + r, z), floor(x - r, z), floor(x, z + r), floor(x, z - r))
/** The turn that makes something facing +z look from `a` to `b`. */
export const towards = (a: { x: number; z: number }, b: { x: number; z: number }) => Math.atan2(b.x - a.x, b.z - a.z)
/** The point `k` of a throw from a to b, `high` over the straight line. */
export const toss = (a: T.Vector3, b: T.Vector3, k: number, high: number, out = V()) => { out.lerpVectors(a, b, k); out.y += 4 * high * k * (1 - k); return out }

const GROUND = 0, THING = 1, ROAD = 2
/** The map has been melted into one mesh. This finds the ground in it again, exactly as it is drawn, and marks the small things on it with where they stand. `lamps` are the houses. */
export function county({ kit, root }: Stagehand) {
  const world = root.parent!, all: T.Mesh[] = [], panes: T.Mesh[] = []
  const visit = (o: T.Object3D) => { if (o === root) return; if (o instanceof T.Mesh && !(o instanceof T.InstancedMesh)) { const m = o.material; if (m === paint) all.push(o); else if (m === kit.window || m === kit.windowOff) panes.push(o) } o.children.forEach(visit) }
  visit(world)
  const size = (m: T.Mesh) => m.geometry.attributes.position.count, map = all.filter((m) => m.parent === world).sort((a, b) => size(b) - size(a))[0], own = panes.filter((m) => m.parent === world)
  // A new thing begins where the index never looks back again. The longest run of loose triangles is the ground.
  const parts = (g: T.BufferGeometry) => { const ix = g.index!.array, n = ix.length, least = new Uint32Array(n + 1); least[n] = 1e9; for (let i = n - 1; i >= 0; i--) least[i] = Math.min(least[i + 1], ix[i]); const out: [number, number][] = []; let from = 0, top = 0; for (let i = 0; i < n; i += 3) { if (i && least[i] > top) { out.push([from, top]); from = least[i] } top = Math.max(top, ix[i], ix[i + 1], ix[i + 2]) } out.push([from, top]); return out }
  const g = map.geometry, pos = g.attributes.position, col = g.attributes.color, list = parts(g), runs: [number, number][] = []
  list.forEach(([a, b], i) => { if (b - a !== 2) return; const r = runs[runs.length - 1]; if (r && r[1] === i - 1) r[1] = i; else runs.push([i, i]) })
  const land = runs.reduce((a, b) => (b[1] - b[0] > a[1] - a[0] ? b : a)), tri: number[] = [], things: { x: number; z: number }[] = []
  // Of a road, short pieces are things as well. It is grey all over, and houses are not.
  const grey = new T.Color(), paved = (v: number) => ['#6b6970', '#e4e2dc', '#d9d5cc'].some((h) => Math.abs(grey.set(h).r - col.getX(v)) + Math.abs(grey.g - col.getY(v)) + Math.abs(grey.b - col.getZ(v)) < 0.004)
  const mark = (p: T.BufferAttribute | T.InterleavedBufferAttribute, some: [number, number][], isLand: (i: number) => boolean) => {
    const home = new Float32Array(p.count * 4); let last = { x: 1e9, z: 0 }
    some.forEach(([a, b], i) => {
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, low = 1e9; for (let v = a; v <= b; v++) { const x = p.getX(v), z = p.getZ(v); x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); low = Math.min(low, p.getY(v)) }
      const x = (x0 + x1) / 2, z = (z0 + z1) / 2, kind = isLand(i) ? GROUND : Math.max(x1 - x0, z1 - z0) > 0.7 || (p === pos && paved(a)) ? ROAD : THING
      if (kind === GROUND) { if (low > -0.7) for (let v = a; v <= b; v++) tri.push(p.getX(v), p.getY(v), p.getZ(v)) } else if (kind === THING && Math.hypot(x - last.x, z - last.z) > 0.34) things.push((last = { x, z }))
      const h = kind === THING ? last : { x, z }; for (let v = a; v <= b; v++) home.set([h.x, h.z, kind, -1], v * 4)
    })
    return new T.BufferAttribute(home, 4)
  }
  g.setAttribute('home', mark(pos, list, (i) => i >= land[0] && i <= land[1]))
  const lamps: { x: number; z: number }[] = [], before = things.length; for (const m of own) m.geometry.setAttribute('home', mark(m.geometry.attributes.position, parts(m.geometry), () => false)); lamps.push(...things.splice(before))
  const ground = surface(new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(tri, 3))))
  /** Whatever stands where `at` says so goes into the ground for as long as `gone` in the shader says. */
  const aside = (at: (x: number, z: number) => boolean) => { for (const m of [map, ...own]) { const h = m.geometry.attributes.home as T.BufferAttribute; for (let v = 0; v < h.count; v++) h.setW(v, h.getZ(v) === THING && at(h.getX(v), h.getY(v)) ? 1 : -1); h.needsUpdate = true } }
  return { map, all, panes, own, ground, lamps, aside }
}
/** While the show is on, everything painted on the map also goes through this: `w` is where it is and `home` what it belongs to (x, z, kind: 0 is the ground, and 1 if it steps aside). `shape` may move `w`, `color` may change `c` and add `glow`, and `lamp` does the same for the windows. */
export function repaint({ root }: Stagehand, { map, all, panes, own }: ReturnType<typeof county>, key: string, uniforms: Record<string, T.IUniform>, { head = '', shape = '', color = '', lamp = '' }: { head?: string; shape?: string; color?: string; lamp?: string }) {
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
/** A picture of the whole map for a shader: read it at `w.xz/50.+.5`. */
export function chart(value: (x: number, z: number) => number, n = 500) {
  const data = new Uint8Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) data[j * n + i] = Math.round(255 * Math.min(1, Math.max(0, value(((i + 0.5) / n - 0.5) * 50, ((j + 0.5) / n - 0.5) * 50))))
  const t = new T.DataTexture(data, n, n, T.RedFormat); t.magFilter = t.minFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t
}
/** How far a spot is from the lines of a name that lies on the land. */
export function farFrom(strokes: Stroke[], put: (x: number, y: number) => T.Vector3) {
  const dots = strokes.flatMap((s) => { const n = Math.ceil(s.long / 0.05); return Array.from({ length: n + 1 }, (_, k) => { const a = s.at(k / n), p = put(a.x, a.y); return [p.x, p.z] }) })
  return (x: number, z: number) => { let far = 1e9; for (const d of dots) far = Math.min(far, Math.abs(d[0] - x) < 2 ? Math.hypot(d[0] - x, d[1] - z) : 1e9); return far }
}
/** A line of points as a smooth curve that lies on the floor. */
export const lay = (pts: [number, number][], floor: Level, up = 0.05, step = 0.12) => { const c = new T.CatmullRomCurve3(pts.map(([x, z]) => V(x, 0, z)), false, 'centripetal'), n = Math.ceil(c.getLength() / step); return Array.from({ length: n + 1 }, (_, i) => { const p = c.getPointAt(i / n); return p.setY(Math.max(0, floor(p.x, p.z)) + up) }) }
/** A walk along such a line: where one is at `k` from 0 to 1. */
export const along = (line: T.Vector3[]) => { const far = [0]; for (let i = 1; i < line.length; i++) far.push(far[i - 1] + line[i].distanceTo(line[i - 1])); const long = far[far.length - 1]; return { long, at(k: number, out = V()) { const d = Math.min(1, Math.max(0, k)) * long; let i = 1; while (i < line.length - 1 && far[i] < d) i++; return out.lerpVectors(line[i - 1], line[i], (d - far[i - 1]) / (far[i] - far[i - 1] || 1)) } } }
