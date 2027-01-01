// What the celebrations of the county share: the county itself as an actor (its ground, trees, houses and water can change, and make room), quiet traffic, and small people.
import * as T from 'three'
import { paint } from '@/engine/bake'
import { dice, part, pop, ramp } from '@/engine/ease'
import type { Kit } from '@/engine/kit'
import { dots, type Stroke } from '@/engine/letters'
import type { Stagehand } from '@/engine/party'
import { V, away, crowd, mould } from '@/engine/stagecraft'
import { ground } from './ground'
import { doll, home, limb } from '../shared'
import { COATS, castle, cathedral, figure, gustavianum, lime } from './models'

export const NAME = 'UPPSALA', UP = V(0, 1, 0)
/** Always the same scatter around 0, from -1 to 1. */
export const stray = (i: number, k: number) => dice(i, k) * 2 - 1
/** Points of the strokes in the order they are written, each with how far the pen is then. */
export const along = (strokes: Stroke[], starts: number[], gap: number) => strokes.flatMap((s, i) => dots([s], gap).map((d, k, all) => ({ ...d, at: starts[i] + ((k + 0.5) / all.length) * s.long })))
/** How far a spot is from the lines of a name on the land: under `r`, or 9. */
export function reachOf(strokes: Stroke[], put: (x: number, y: number) => T.Vector3, r = 0.7) {
  const all = strokes.flatMap((s) => { const n = Math.ceil(s.long / 0.06); return Array.from({ length: n + 1 }, (_, k) => { const a = s.at(k / n), p = put(a.x, a.y); return [p.x, p.z] }) })
  return (x: number, z: number) => { let far = 9; for (const [a, b] of all) if (Math.abs(a - x) < r && Math.abs(b - z) < r) far = Math.min(far, Math.hypot(a - x, b - z)); return far < r ? far : 9 }
}

const FINDS = ['mounds', 'bruk', 'spanner', 'shoes', 'linnaeus', 'tools'], at = V()
/** What moves by itself: trains, cars, boats, clouds, geese and the flames of the bonfires. */
function movers({ root, target }: Stagehand) { const stay = new Set(FINDS.map((id) => target(id))), found: T.Object3D[] = [], look = (o: T.Object3D) => { if (o === root || stay.has(o)) return; if (o.userData.live) found.push(o); else o.children.forEach(look) }; look(root.parent!); return found }
/** Clouds and geese stay out of the picture, and the rest as long as it is where `where` says so. */
export const quiet = (stage: Stagehand, where: (x: number, z: number) => boolean) => movers(stage).forEach((o) => away(stage.root, o, () => { at.setFromMatrixPosition(o.matrixWorld); return at.y > 2.5 || where(at.x, at.z) }))
/** The bonfires that burn on the map every evening. `lit` says whether this one does yet. */
export function bonfires(stage: Stagehand, lit: (i: number) => boolean) {
  const all = movers(stage).filter((o) => o.parent !== stage.root.parent && o.parent!.children.some((c) => c instanceof T.Sprite)).map((o) => ({ o, at: V().setFromMatrixPosition(o.parent!.matrixWorld) }))
  all.forEach(({ o }, i) => o.parent!.children.filter((c) => c === o || c instanceof T.Sprite).forEach((c) => away(stage.root, c, () => !lit(i)))); return all.map((b) => b.at)
}

/** The map has been melted into one mesh. This finds the ground, the trees and the houses in it again, and for as long as the show is on, everything goes through a bit of GLSL: `ground` and `thing` (what stands on it) may change the colour `c` at `w`, `top` that of what can move and `water` that of the sea, lakes and rivers. `up` is how level it is. A tree or house goes into the ground when `clock` gets to what `gone` says for its spot; below zero it stays. */
export function county({ root, kit }: Stagehand, key: string, uniforms: Record<string, T.IUniform>, { head = '', ground: soil = '', thing = '', top = '', water = '' }: { head?: string; ground?: string; thing?: string; top?: string; water?: string }, gone: (x: number, z: number) => number) {
  const land = ground(), world = root.parent!, meshes: T.Mesh[] = [], visit = (o: T.Object3D) => { if (o === root) return; if (o instanceof T.Mesh && !(o instanceof T.InstancedMesh)) meshes.push(o); o.children.forEach(visit) }; visit(world)
  const size = (m: T.Mesh) => m.geometry.attributes.position.count, still = meshes.filter((m) => m.parent === world), map = still.filter((m) => m.material === paint).sort((a, b) => size(b) - size(a))[0], panes = still.filter((m) => m.material === kit.window || m.material === kit.windowOff)
  // A new piece begins where the index never looks back again. The longest run of loose triangles is the ground.
  const parts = (g: T.BufferGeometry) => { const ix = g.index!.array, n = ix.length, least = new Uint32Array(n + 1); least[n] = 4e9; for (let i = n - 1; i >= 0; i--) least[i] = Math.min(least[i + 1], ix[i]); const out: [number, number][] = []; let from = 0, high = 0; for (let i = 0; i < n; i += 3) { if (i && least[i] > high) { out.push([from, high]); from = least[i] } high = Math.max(high, ix[i], ix[i + 1], ix[i + 2]) } out.push([from, high]); return out }
  const id = `home_${key}`, pos = map.geometry.attributes.position, list = parts(map.geometry), home = new Float32Array(pos.count * 2); let run = [0, -1], from = 0, last = { x: 99, z: 99, g: -1 }
  list.forEach(([a, b], i) => { if (b - a !== 2) from = i + 1; else if (i - from > run[1] - run[0]) run = [from, i] })
  // Pieces that follow each other and stand together are one thing.
  const spot = (p: T.BufferAttribute | T.InterleavedBufferAttribute, [a, b]: [number, number]) => { const box = new T.Box3(); for (let v = a; v <= b; v++) box.expandByPoint(at.fromBufferAttribute(p, v)); return { x: (box.min.x + box.max.x) / 2, z: (box.min.z + box.max.z) / 2, wide: Math.max(box.max.x - box.min.x, box.max.z - box.min.z) } }, stands: (typeof last)[] = []
  list.forEach((part, i) => {
    let kind = 2, g = -1; const { x, z, wide } = spot(pos, part)
    if (i >= run[0] && i <= run[1]) kind = 0
    else if (wide < 0.8 && land.clear(x, z) > 0.05) { kind = 1; const h = land.homes.find((o) => Math.hypot(o.x - x, o.z - z) < 0.285), X = h?.x ?? x, Z = h?.z ?? z; if (Math.hypot(last.x - X, last.z - Z) > (h ? 0.01 : 0.24)) stands.push((last = { x: X, z: Z, g: gone(X, Z) })); g = last.g }
    for (let v = part[0]; v <= part[1]; v++) home.set([kind, g], v * 2)
  })
  map.geometry.setAttribute(id, new T.BufferAttribute(home, 2))
  for (const m of panes) { const p = m.geometry.attributes.position, h = new Float32Array(p.count * 2); for (const q of parts(m.geometry)) { const s = spot(p, q), t = stands.reduce((a, b) => (Math.hypot(b.x - s.x, b.z - s.z) < Math.hypot(a.x - s.x, a.z - s.z) ? b : a)); for (let v = q[0]; v <= q[1]; v++) h.set([1, t.g], v * 2) } m.geometry.setAttribute(id, new T.BufferAttribute(h, 2)) }
  const u: Record<string, T.IUniform> = { clock: { value: 0 }, ...uniforms }, names = Object.entries(uniforms).map(([k, v]) => `uniform ${v.value instanceof T.Texture ? 'sampler2D' : 'float'} ${k};`).join('')
  const hook = (m: T.Material, body: string, what: string, has: boolean, first?: T.Material['onBeforeCompile']) => {
    m.onBeforeCompile = (s, r) => {
      first?.(s, r); Object.assign(s.uniforms, u)
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${has ? `attribute vec2 ${id};` : `const vec2 ${id}=vec2(2.,-1.);`}uniform float clock;varying vec3 vW;varying float vKind;`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvKind=${id}.x;vW=(modelMatrix*vec4(position,1.)).xyz;if(${id}.y>=0.){float k=clamp((clock-${id}.y)/.6,0.,1.);transformed.y-=1.5*k*k;}`)
      if (body) s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform float clock;varying vec3 vW;varying float vKind;${names}\nfloat hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}\n${head}`).replace('#include <color_fragment>', `#include <color_fragment>\n{vec3 w=vW,c=diffuseColor.rgb;float up=abs(normalize(cross(dFdx(vW),dFdy(vW))).y);${body}diffuseColor.rgb=c;}`)
    }
    m.customProgramCacheKey = () => `uppsala ${key} ${what}`; return m
  }
  const depth = hook(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }), '', 'depth', true), plain = () => new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.86 })
  const swap = (m: T.Mesh, mine: T.Material, sinks: boolean) => { let was = m.material; Object.defineProperty(m, 'material', { configurable: true, get: () => (root.visible ? mine : was), set: (v) => { was = v } }); if (sinks) Object.defineProperty(m, 'customDepthMaterial', { configurable: true, get: () => (root.visible ? depth : undefined), set: () => {} }) }
  swap(map, hook(plain(), `if(vKind<.5){${soil}}else{${thing}}`, 'skin', true), true)
  if (top) { const m = hook(plain(), top, 'top', false); meshes.filter((o) => o !== map && o.material === paint).forEach((o) => swap(o, m, false)) }
  if (water) for (const o of meshes) { const m = o.material as T.MeshStandardMaterial; if (m.userData.water) swap(o, hook(new T.MeshStandardMaterial({ color: m.color, roughness: m.roughness }), water, `water ${m.color.getHexString()}`, false, m.onBeforeCompile), false) }
  // Windows keep what day and night do to them, and only go down with their house.
  panes.forEach((m, i) => { const old = m.material as T.MeshStandardMaterial, mine = hook(old.clone(), '', `pane${i}`, true) as T.MeshStandardMaterial; swap(m, mine, true); m.onBeforeRender = () => { mine.emissiveIntensity = old.emissiveIntensity; mine.emissive.copy(old.emissive); mine.color.copy(old.color) } })
  return u
}
/** A crowd, eight coats, with their arms down or up. `put` them all every time, and `send`. */
export function people(kit: Kit, root: T.Object3D, n: number) {
  const looks = [false, true].map((arms) => COATS.map((_, k) => { const c = crowd(root, mould((g) => figure(kit, g, 0, 0, 0, k * 5 + 1, { arms, coat: COATS[k] })), Math.ceil(n / 8)); c.mesh.castShadow = true; return c })), q = new T.Quaternion()
  return { put(i: number, p: T.Vector3, turn: number, size: number, up: boolean) { q.setFromAxisAngle(UP, turn); for (const k of [0, 1]) looks[k][i % 8].put(Math.floor(i / 8), p, q, k === +up ? size : 0) }, send() { looks.flat().forEach((c) => c.send()) } }
}
/** A learned man of the 1700s: white wig, knee breeches, and a three-cornered hat that comes off. */
export function gent(kit: Kit, root: T.Object3D, coat: string, trim: string, hat: string) {
  const m = doll(kit, root, coat, { hair: '#f2efe6', trousers: '#efe6d2' }); for (const s of [-1, 1]) for (const y of [0.4, 0.36]) kit.ball(m, '#f2efe6', 0.03, s * 0.088, y, -0.01)
  kit.box(m, '#ffffff', 0.05, 0.09, 0.02, 0, 0.27, 0.075); kit.box(m, trim, 0.018, 0.16, 0.012, 0, 0.15, 0.1)
  const top = kit.live(m, 0, 0.505, -0.005); kit.disk(top, hat, 0.08, 0.06, 0, 0, 0, 0.065, 12); for (const a of [0, 2.094, 4.189]) kit.box(top, hat, 0.2, 0.05, 0.016, Math.sin(a) * 0.075, 0, Math.cos(a) * 0.075).rotation.y = a
  const arms = [-1, 1].map((s) => limb(kit, m, coat, s)); m.scale.setScalar(1.18); return { m, top, arms }
}
/** Uppsala itself, large enough to have people in it: the river with its weir, two bridges, and the town on both sides. It takes the place of the small one on the map. */
export function fyris(stage: Stagehand) {
  const { kit, root } = stage, s = ground().spot('uppsala'), g = kit.live(root, s.x, s.y, s.z), HALF = 0.27
  for (const o of [stage.doors.find((d) => d.path.endsWith('uppsala/uppsala'))?.group, root.parent!.children.find((c) => c.name === 'suburbs')]) if (o) away(root, o)
  kit.disk(g, '#8fae5a', 1.38, 0.04, 0, -0.02, 0, 1.36, 40); kit.disk(g, '#cdbfa6', 0.62, 0.012, -0.66, 0.018, -0.36, 0.62, 28)
  // The river comes in from the real one in the north and leaves in the south. Halfway it drops over the mill weir.
  const curve = new T.CatmullRomCurve3([V(0.19, 0, -1.36), V(0.12, 0, -0.85), V(0.1, 0, -0.3), V(0.26, 0, 0.2), V(0.44, 0, 0.7), V(0.56, 0, 1.26)]), DROP = 0.47, high = (u: number) => 0.035 + 0.15 * (1 - ramp(u, DROP - 0.035, DROP + 0.035)) * ramp(u, 0, 0.12)
  const at = (u: number, off = 0) => { const p = curve.getPointAt(Math.min(1, Math.max(0, u))), d = curve.getTangentAt(Math.min(1, Math.max(0, u))); return { x: p.x - d.z * off, z: p.z + d.x * off, h: high(u), dx: d.x, dz: d.z } }
  { // Banks and water, as one strip each.
    const N = 90, strip = (o0: number, y0: number, o1: number, y1: number, paint: string | T.Material) => { const pos: number[] = []; for (let i = 0; i < N; i++) { const q = (u: number, o: number, y: number) => { const p = at(u, o); return [p.x, y < -1 ? 0.015 : p.h + y, p.z] }, a = q(i / N, o0, y0), b = q(i / N, o1, y1), c = q((i + 1) / N, o0, y0), d = q((i + 1) / N, o1, y1); pos.push(...a, ...c, ...b, ...b, ...c, ...d) } const m = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)); m.computeVertexNormals(); return kit.mesh(g, m, paint) }
    strip(HALF, 0, -HALF, 0, kit.water('#2f7598', '#9fd2dc')); for (const o of [-1, 1]) { const e = (a: number, y: number, b: number, z: number, c: string) => (o < 0 ? strip(b * o, z, a * o, y, c) : strip(a * o, y, b * o, z, c)); e(HALF + 0.13, 0.035, HALF, 0.035, '#b9ab92'); e(HALF + 0.3, -9, HALF + 0.13, 0.035, '#86a953'); e(HALF, 0.035, HALF, -0.02, '#93877a') }
    for (let i = 0; i < 40; i++) { const p = at(DROP + 0.075 * (dice(i, 1) - 0.32), (dice(i, 2) - 0.5) * 0.5); kit.ball(g, '#ffffff', 0.022 + 0.018 * dice(i, 3), p.x, p.h + 0.004, p.z, 0.016) }
  }
  const bridge = (u: number, wide: number) => { const p = at(u), b = kit.group(g, p.x, p.h + 0.36, p.z); b.rotation.y = Math.atan2(-p.dz, p.dx); kit.box(b, '#a9a297', wide, 0.05, 0.98, 0, 0, 0); for (const x of [-1, 1]) { kit.box(b, '#5b5f66', 0.015, 0.05, 0.94, (x * wide) / 2, 0.05, 0); for (const z of [-1, 1]) kit.box(b, '#a9a297', wide, 0.42, 0.1, 0, -0.38, z * 0.4) } return b }
  bridge(0.05, 0.36); bridge(0.945, 0.38)
  // The town on its own sides of the river: church, university and castle in the west, where the ground rises.
  const dome = kit.group(g, -0.72, 0.03, -0.5); dome.scale.setScalar(1.05); cathedral(kit, dome)
  const old = kit.group(g, -1.12, 0.02, 0.06); old.rotation.y = Math.PI / 2; old.scale.setScalar(0.8); gustavianum(kit, old)
  const hill = kit.group(g, -0.66, 0.0, 0.66); kit.disk(hill, '#7fa24c', 0.56, 0.16, 0, 0, 0, 0.45, 26); hill.scale.z = 0.8; const pink = kit.group(g, -0.66, 0.155, 0.66); pink.rotation.y = 0.12; pink.scale.setScalar(0.82); castle(kit, pink)
  for (const [x, z, w, c, t] of [[0.74, -0.98, 0.3, '#e3bd84', 0], [1.08, -0.62, 0.28, '#d99a7a', 0.2], [-0.3, -1.14, 0.26, '#e0b07c', 0]] as const) home(kit, g, 'town', x, z, { w: 0.22, d: w, h: 0.24, y: 0.02, turn: t, wall: c, floors: 2, i: Math.round(w * 100) })
  for (const [x, z] of [[-0.22, 1.04], [1.12, -0.1], [1.02, 0.2], [0.94, -0.36]]) lime(kit, g, x, z, 0.01, 0.34)
  return (t: number) => { g.scale.setScalar(0.4 + 0.6 * pop(part(t, 0, 0.4))) }
}
