// What the celebrations in shows/ share: the name in one line or two, how a phone sees it, everyday traffic that waits, and the real ground and sea bed.
import * as T from 'three'
import { paint } from '@/engine/bake'
import type { P2 } from '@/engine/kit'
import type { Stroke } from '@/engine/letters'
import type { Shot, Stagehand } from '@/engine/party'
import { away } from '@/engine/stagecraft'
import { RIM, surface } from './ground'

/** A phone is too narrow for the name in one line. */
export const isTall = () => typeof innerWidth !== 'undefined' && innerWidth / innerHeight < 0.8
export const spelt = (tall: boolean) => (tall ? 'NORD\nLAND' : 'NORDLAND')
/** `high` is `near` on a phone, and `aim` what is in the middle there. */
export const seen = (tall: boolean, shots: (Shot & { high?: number; aim?: Shot['target'] })[]): Shot[] => shots.map(({ high, aim, ...s }) => (tall ? { ...s, near: high ?? s.near, target: aim ?? s.target } : s))

const FINDS = ['lundehund', 'utrost', 'reef', 'lefse', 'whisky', 'coastroad', 'boat', 'tower', 'head', 'borgefjell']
/** Clouds and eagles wait, and so does every boat that comes into the box between these corners. The finds with these ids make room, the others stay. */
export function clear({ root, target, doors }: Stagehand, [x0, z0, x1, z1]: [number, number, number, number], ...ids: string[]) {
  const stay = new Set<T.Object3D>([root, ...FINDS.map(target), ...doors.map((d) => d.group)]), holds = (o: T.Object3D) => { let any = false; o.traverse((c) => { any ||= stay.has(c) }); return any }
  for (const id of ids) away(root, target(id))
  for (const o of root.parent?.children ?? []) if (o.userData.live && !holds(o)) away(root, o, () => o.position.y > 1.9 || (o.position.x > x0 && o.position.x < x1 && o.position.z > z0 && o.position.z < z1))
}
/** How high the real ground is at x, z (0 is the sea), from a map that only answers to latitude and longitude. */
export function footing({ locate }: Pick<Stagehand, 'locate'>) {
  const o = locate(67, 14), a = locate(68, 14).sub(o), b = locate(67, 15).sub(o), det = a.x * b.z - a.z * b.x
  return (x: number, z: number) => { const u = x - o.x, v = z - o.z; return locate(67 + (u * b.z - v * b.x) / det, 14 + (v * a.x - u * a.z) / det).y }
}
/** Is this spot on the round map? */
const onMap = (x: number, z: number, edge = 0.1) => Math.hypot(x, z / RIM.squeeze) < RIM.r - edge
/** Islands that are not in the relief, but models of their own. */
const ISLES: [x: number, z: number, r: number][] = [[-4.95, 7.08, 1.3], [2.2, 4.5, 1.2], [6.6, 1.5, 0.7], [11.1, 1.5, 0.7]]
/** How far out at sea a spot is: 0 on land. Read it in a shader at `p*vec2(1./57.,1./35.)+.5`. */
export function offing(floor: (x: number, z: number) => number) {
  const w = 285, h = 175, at = (i: number, j: number): P2 => [((i + 0.5) / w - 0.5) * 57, ((j + 0.5) / h - 0.5) * 35], d = new Float32Array(w * h).fill(99), step = 0.2
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const [x, z] = at(i, j); if ((onMap(x, z) && floor(x, z) > 0.01) || ISLES.some(([a, b, r]) => Math.hypot(x - a, z - b) < r)) d[j * w + i] = 0 }
  const sweep = (j: number, i: number, dj: number, di: number) => { const q = j * w + i; for (const [a, b, c] of [[0, di, 1], [dj, 0, 1], [dj, di, 1.41], [dj, -di, 1.41]]) { const u = i + b, v = j + a; if (u >= 0 && v >= 0 && u < w && v < h) d[q] = Math.min(d[q], d[v * w + u] + c * step) } }
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) sweep(j, i, -1, -1)
  for (let j = h - 1; j >= 0; j--) for (let i = w - 1; i >= 0; i--) sweep(j, i, 1, 1)
  const data = new Uint16Array(w * h); d.forEach((v, i) => (data[i] = T.DataUtils.toHalfFloat(v)))
  const map = new T.DataTexture(data, w, h, T.RedFormat, T.HalfFloatType); map.minFilter = map.magFilter = T.LinearFilter; map.needsUpdate = true
  return map
}

/** What a corner of the map belongs to. */
const GROUND = 0, THING = 1, OTHER = 2
/** The map has been melted into one mesh. This finds the ground, and everything that stands on it, again. `aside` sends things into the ground when the uniform `pen` has come to the number that `at` gives them. */
export function county({ kit, root }: Pick<Stagehand, 'kit' | 'root'>) {
  const world = root.parent!, all: T.Mesh[] = [], panes: T.Mesh[] = [], visit = (o: T.Object3D) => { if (o === root) return; if (o instanceof T.Mesh && !(o instanceof T.InstancedMesh)) { if (o.material === paint) all.push(o); else if (o.material === kit.window || o.material === kit.windowOff) panes.push(o) } o.children.forEach(visit) }
  visit(world)
  const size = (m: T.Mesh) => m.geometry.attributes.position.count, map = all.filter((m) => m.parent === world).sort((a, b) => size(b) - size(a))[0], own = panes.filter((m) => m.parent === world)
  // A new thing begins where the index never looks back again. A run of loose triangles is ground, or the walls of a house.
  const parts = (g: T.BufferGeometry) => { const ix = g.index!.array, n = ix.length, least = new Uint32Array(n + 1); least[n] = 1e9; for (let i = n - 1; i >= 0; i--) least[i] = Math.min(least[i + 1], ix[i]); const out: [number, number][] = []; let from = 0, top = 0; for (let i = 0; i < n; i += 3) { if (i && least[i] > top) { out.push([from, top]); from = least[i] } top = Math.max(top, ix[i], ix[i + 1], ix[i + 2]) } out.push([from, top]); return out }
  const pos = map.geometry.attributes.position, list = parts(map.geometry), runs: [number, number][] = []
  list.forEach(([a, b], i) => { if (b - a !== 2) return; const r = runs[runs.length - 1]; if (r && r[1] === i - 1) r[1] = i; else runs.push([i, i]) })
  const land = runs.reduce((a, b) => (b[1] - b[0] > a[1] - a[0] ? b : a)), walls = new Map(runs), home = new Float32Array(pos.count * 4), tri: number[] = [], stands: P2[] = []; let house: { x: number; z: number; wide: number } | null = null
  const middle = (p: T.BufferAttribute | T.InterleavedBufferAttribute, a: number, b: number) => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let v = a; v <= b; v++) { x0 = Math.min(x0, p.getX(v)); x1 = Math.max(x1, p.getX(v)); z0 = Math.min(z0, p.getZ(v)); z1 = Math.max(z1, p.getZ(v)) } return { x: (x0 + x1) / 2, z: (z0 + z1) / 2, wide: Math.max(x1 - x0, z1 - z0) } }
  list.forEach(([a, b], i) => {
    const m = middle(pos, a, b); let h = [m.x, m.z, THING]
    if (i >= land[0] && i <= land[1]) { h[2] = GROUND; if (Math.min(pos.getY(a), pos.getY(a + 1), pos.getY(b)) > -0.7) for (let v = a; v <= b; v++) tri.push(pos.getX(v), pos.getY(v), pos.getZ(v)) } else if (m.wide > 0.8) h[2] = OTHER
    else { const end = walls.get(i); if (end !== undefined) { house = middle(pos, a, list[end][1]); stands.push([house.x, house.z]) } if (house && Math.hypot(house.x - m.x, house.z - m.z) < Math.max(0.4, house.wide * 0.8)) h = [house.x, house.z, THING] }
    for (let v = a; v <= b; v++) home.set([h[0], h[1], h[2], -1], v * 4)
  })
  map.geometry.setAttribute('home', new T.BufferAttribute(home, 4))
  for (const m of own) { const p = m.geometry.attributes.position, h4 = new Float32Array(p.count * 4); for (const [a, b] of parts(m.geometry)) { const c = middle(p, a, b), h = stands.reduce((s, e) => (Math.hypot(e[0] - c.x, e[1] - c.z) < Math.hypot(s[0] - c.x, s[1] - c.z) ? e : s)); for (let v = a; v <= b; v++) h4.set([h[0], h[1], THING, -1], v * 4) } m.geometry.setAttribute('home', new T.BufferAttribute(h4, 4)) }
  return { map, all, own, ground: surface(new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(tri, 3)))), aside(at: (x: number, z: number) => number) { for (const m of [map, ...own]) { const h = m.geometry.attributes.home as T.BufferAttribute; for (let v = 0; v < h.count; v++) if (h.getZ(v) === THING) h.setW(v, at(h.getX(v), h.getY(v))); h.needsUpdate = true } } }
}
/** While the show is on, everything painted on the map also goes through this: `w` is where it is and `c` its colour. */
export function repaint({ root }: Stagehand, { map, all, own }: ReturnType<typeof county>, key: string, uniforms: Record<string, T.IUniform>, head: string, color: string) {
  const hook = (m: T.Material, has: boolean, body: string, id: string) => {
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, uniforms)
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${has ? 'attribute vec4 home;' : 'const vec4 home=vec4(0.,0.,2.,-1.);'}varying vec3 vW;\n${head}`).replace('#include <begin_vertex>', '#include <begin_vertex>\nif(home.w>=0.)transformed.y-=1.1*smoothstep(home.w-.02,home.w+.02,pen);vW=(modelMatrix*vec4(position,1.)).xyz;')
      if (body) s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW;\n${head}`).replace('#include <color_fragment>', `#include <color_fragment>\n{vec3 w=vW,c=diffuseColor.rgb;${body}diffuseColor.rgb=c;}`)
    }
    m.customProgramCacheKey = () => key + id + has; return m
  }
  const swap = (m: T.Mesh, mine: T.Material, depth?: T.Material) => { let was = m.material; Object.defineProperty(m, 'material', { configurable: true, get: () => (root.visible ? mine : was), set: (v) => { was = v } }); if (depth) Object.defineProperty(m, 'customDepthMaterial', { configurable: true, get: () => (root.visible ? depth : undefined), set: () => {} }) }
  const skins = [true, false].map((has) => hook(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.86 }), has, color, 'skin')), depth = hook(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }), true, '', 'depth'), pane = hook(new T.MeshStandardMaterial({ color: '#5d7389', roughness: 0.35 }), true, '', 'pane')
  for (const m of all) if (m === map) swap(m, skins[0], depth); else swap(m, skins[1])
  for (const m of own) swap(m, pane)
}
/** For any spot, how far it is from the lines of a name, and how far the pen had come there. `put` says where the name lies. */
export function reachOf(strokes: Stroke[], starts: number[], put: (x: number, y: number) => T.Vector3) {
  const spots = strokes.flatMap((s, i) => { const n = Math.ceil(s.long / 0.03); return Array.from({ length: n + 1 }, (_, k) => { const a = s.at(k / n), p = put(a.x, a.y); return [p.x, p.z, starts[i] + (k / n) * s.long] }) })
  return (x: number, z: number) => { let far = 99, at = 0; for (const [a, b, d] of spots) { const e = Math.hypot(a - x, b - z); if (e < far) { far = e; at = d } } return { far, at } }
}
