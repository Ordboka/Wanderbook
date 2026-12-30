// What the shows in Lithuania share: the real country takes part in them.
import * as T from 'three'
import { paint } from '@/engine/bake'
import type { P2 } from '@/engine/kit'
import { spell } from '@/engine/letters'
import type { Stagehand } from '@/engine/party'
import type { ink } from '@/engine/landscape'
import { away } from '@/engine/stagecraft'
import { ground } from './ground'

/** The everyday trains, cars, clouds and gulls would run right through a name on the land. So would the balloons. Cars and gulls are known by their size. */
export function hush({ root }: Stagehand) { root.parent?.traverse((o) => { if (o.name.startsWith('vehicle') || (o.parent === root.parent && o.scale.x === 0.35)) away(root, o) }); root.parent?.children.forEach((o) => { if (o !== root && o.userData.live && (o.position.y > 5 || o.scale.x === 0.5 || 'fire' in o)) away(root, o) }) }
/** How far a spot is from these points. Further than `cell` away does not count. */
export function reach(dots: P2[], cell = 0.8) {
  const grid = new Map<number, P2[]>(), key = (x: number, z: number) => Math.floor(x / cell) * 1000 + Math.floor(z / cell)
  for (const d of dots) { const k = key(...d), l = grid.get(k); if (l) l.push(d); else grid.set(k, [d]) }
  return (x: number, z: number) => { let far = cell; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const d of grid.get(key(x + a * cell, z + b * cell)) ?? []) far = Math.min(far, Math.hypot(d[0] - x, d[1] - z)); return far }
}

/** What a corner of the map belongs to. */
const GROUND = 0, TREE = 1, HOUSE = 2, OTHER = 3
type Gone = (x: number, z: number, house: boolean) => number
/** The map has been melted into one mesh. This finds the trees and houses in it again, once, and says for every corner what it belongs to: x, z and kind. */
function county({ root, kit }: Stagehand) {
  const land = ground(), meshes = root.parent!.children.filter((o): o is T.Mesh => o instanceof T.Mesh && !(o instanceof T.InstancedMesh)), size = (m: T.Mesh) => m.geometry.attributes.position.count
  const map = meshes.filter((m) => m.material === paint).sort((a, b) => size(b) - size(a))[0], panes = meshes.filter((m) => m.material === kit.window || m.material === kit.windowOff), lakes = meshes.filter((m) => (m.material as T.Material).userData.water)
  if (map.geometry.attributes.home) return { map, panes, lakes }
  // A new thing begins where the index never looks back again.
  const parts = (g: T.BufferGeometry) => { const ix = g.index!.array, n = ix.length, least = new Uint32Array(n + 1); least[n] = 4e9; for (let i = n - 1; i >= 0; i--) least[i] = Math.min(least[i + 1], ix[i]); const out: P2[] = []; let from = 0, top = 0; for (let i = 0; i < n; i += 3) { if (i && least[i] > top) { out.push([from, top]); from = least[i] } top = Math.max(top, ix[i], ix[i + 1], ix[i + 2]) } out.push([from, top]); return out }
  let tree = { x: 99, z: 99 }
  for (const m of [map, ...panes]) {
    const p = m.geometry.attributes.position, home = new Float32Array(p.count * 3), foot = new Float32Array(p.count)
    for (const [a, b] of parts(m.geometry)) {
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let v = a; v <= b; v++) { const x = p.getX(v), z = p.getZ(v); x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z) }
      const x = (x0 + x1) / 2, z = (z0 + z1) / 2, wide = Math.max(x1 - x0, z1 - z0); let of = [x, z, OTHER]
      if (b - a === 2 && m === map && [a, a + 1, b].every((v) => Math.abs(p.getY(v) - land.floor(p.getX(v), p.getZ(v))) < 0.02)) of = [x, z, GROUND]
      else if (wide < 0.8) { const h = land.homes.find((q) => Math.hypot(q.x - x, q.z - z) < 0.36); if (h) of = [h.x, h.z, HOUSE]; else if (b - a > 2 && m === map) { if (Math.hypot(tree.x - x, tree.z - z) > 0.13) tree = { x, z }; of = [tree.x, tree.z, TREE] } }
      for (let v = a; v <= b; v++) { home.set(of, v * 3); foot[v] = of[2] === TREE ? land.floor(of[0], of[1]) : 0 }
    }
    m.geometry.setAttribute('home', new T.BufferAttribute(home, 3)); m.geometry.setAttribute('foot', new T.BufferAttribute(foot, 1))
  }
  return { map, panes, lakes }
}
/** While the show is on, the real county goes through this. Trees and houses where `gone` gives a second go down into the ground then, in `fall` seconds. `body` is GLSL for the map, the lakes, and what is `live` (the sights and everybody in them): it may change the colour `c` and add `glow`, and knows `w` (where), `was` (its own colour), `home` and `kind` (what it belongs to), `up` (1 is level ground) and `n` (noise). `clock` is the second of the show, `sway` bends the trees, and `lamps` dims the windows. */
export function repaint<U extends Record<string, T.IUniform>>(stage: Stagehand, key: string, uniforms: U, body: { map?: string; lakes?: string; live?: string }, gone: Gone = () => -1, fall = 0.6) {
  const { root } = stage, { map, panes, lakes } = county(stage), off = `off_${key}`, u = { clock: { value: 0 }, sway: { value: 0 }, lamps: { value: 1 }, ...uniforms }
  const known = new Map<string, number>(); for (const m of [map, ...panes]) { const h = m.geometry.attributes.home, when = new Float32Array(h.count).fill(-1); for (let v = 0; v < h.count; v++) { const kind = h.getZ(v); if (kind !== TREE && kind !== HOUSE) continue; const id = `${h.getX(v)},${h.getY(v)}`; let k = known.get(id); if (k === undefined) known.set(id, (k = gone(h.getX(v), h.getY(v), kind === HOUSE))); when[v] = k } m.geometry.setAttribute(off, new T.BufferAttribute(when, 1)) }
  const head = `uniform float clock;${Object.entries(uniforms).map(([k, v]) => `uniform ${v.value instanceof T.Texture ? 'sampler2D' : 'float'} ${k};`).join('')}varying vec3 vW;varying vec3 vHome;float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}`
  const hook = (m: T.Material, paints: string, id: string, has = true) => {
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, u)
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${has ? `attribute vec3 home;attribute float foot;attribute float ${off};` : `const vec3 home=vec3(0.);const float foot=0.;const float ${off}=-1.;`}uniform float clock;uniform float sway;varying vec3 vW;varying vec3 vHome;`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvHome=home;vW=(modelMatrix*vec4(position,1.)).xyz;if(home.z==1.)transformed.xz+=sway*max(0.,position.y-foot)*vec2(sin(home.x*.35+home.y*.2),.25);if(${off}>=0.){float k=clamp((clock-${off})/${fall.toFixed(3)},0.,1.);transformed.y-=1.5*k*k;}`)
      if (paints) s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${head}`).replace('#include <color_fragment>', `#include <color_fragment>\nvec3 w=vW,c=diffuseColor.rgb,was=c,glow=vec3(0.);vec2 home=vHome.xy;float kind=floor(vHome.z+.5),up=abs(normalize(cross(dFdx(vW),dFdy(vW))).y),n=nn(w.xz*1.1)*.6+nn(w.xz*4.3)*.4;{${paints}}diffuseColor.rgb=c;`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=glow;')
    }
    m.customProgramCacheKey = () => `lithuania ${key} ${id}${has}`; return m
  }
  const plain = (o: { color?: string; roughness?: number } = {}) => new T.MeshStandardMaterial(o.color ? o : { vertexColors: true, roughness: 0.86 }), depth = hook(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }), '', 'depth')
  // Several shows may have been built for one visitor, so each asks whoever was there before.
  const swap = (m: T.Mesh, mine: T.Material, casts: boolean) => { for (const [k, v] of [['material', mine], ...(casts ? [['customDepthMaterial', depth] as const] : [])] as [keyof T.Mesh, T.Material][]) { const old = Object.getOwnPropertyDescriptor(m, k), before = old?.get ? () => old.get!.call(m) : ((x) => () => x)(old?.value); let set: unknown; Object.defineProperty(m, k, { configurable: true, get: () => (root.visible ? v : (set ?? before())), set: (x) => { set = x } }) } }
  if (body.live) { const live = hook(plain(), body.live, 'live', false), visit = (o: T.Object3D) => { if (o === root) return; if (o instanceof T.Mesh && !(o instanceof T.InstancedMesh) && o !== map && o.material === paint) swap(o, live, false); o.children.forEach(visit) }; visit(root.parent!) }
  swap(map, hook(plain(), body.map ?? 'c=c;', 'map'), true); if (body.lakes) { const lake = hook(plain({ color: '#2f7fae', roughness: 0.5 }), body.lakes, 'lakes', false); lakes.forEach((m) => swap(m, lake, false)) }
  // Windows keep what day and night do to them, and only go down with their house.
  panes.forEach((m, i) => { const old = m.material as T.MeshStandardMaterial, mine = hook(old.clone(), '', `pane${i}`) as T.MeshStandardMaterial, before = m.onBeforeRender; swap(m, mine, true); m.onBeforeRender = (...a) => { before.apply(m, a); mine.emissiveIntensity = old.emissiveIntensity * u.lamps.value; mine.emissive.copy(old.emissive); mine.color.copy(old.color) } })
  return u
}

/** Where the name lies: across the plain, between the hills in the west and the lakes in the east. */
export const WORD = 'LIETUVA', MID: P2 = [-3.1, -4.4], WIDE = 25, DEEP = 1.2
/** The name on the real ground, a little stretched away from the audience because they see it at a slant. */
export function name(stage: Stagehand) {
  const { floor } = ground(), { strokes, wide } = spell(WORD, stage), size = WIDE / wide, put = (x: number, y: number, z = 0, out = new T.Vector3()) => { out.set(MID[0] + x * size, 0, MID[1] - y * size * DEEP); return out.setY(Math.max(0.03, floor(out.x, out.z)) + z * size) }
  /** How far a spot is from the letters. */
  const near = reach(strokes.flatMap((s) => { const n = Math.ceil(s.long / 0.03); return Array.from({ length: n + 1 }, (_, k): P2 => { const a = s.at(k / n), p = put(a.x, a.y); return [p.x, p.z] }) }), 1.2)
  return { strokes, size, wide, put, near, /** For `repaint`: is it on a letter, or does it stand in front of one? */ blocks: (x: number, z: number, r = 0.4) => Math.min(near(x, z), near(x, z - 0.25), near(x, z - 0.5) + 0.1) < r }
}
/** GLSL for where a spot on the ground is on the page of `ink`: x is how far from the pen's line and y how far along it, in letters. */
export const penAt = (page: ReturnType<typeof ink>, size: number) => `vec2 k=vec2(9.,0.);{vec2 q=${page.uv(`(w.x-(${MID[0].toFixed(3)}))/${size.toFixed(4)}`, `((${MID[1].toFixed(3)})-w.z)/${(size * DEEP).toFixed(4)}`)};if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)k=texture2D(page,q).rg;}`
