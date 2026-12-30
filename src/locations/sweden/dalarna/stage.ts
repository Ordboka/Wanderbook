// What several of the shows in Dalarna share.
import * as T from 'three'
import { paint } from '@/engine/bake'
import type { P2 } from '@/engine/kit'
import { arc, type spell } from '@/engine/letters'
import type { Stagehand } from '@/engine/party'
import { away } from '@/engine/stagecraft'
import { ground } from './ground'

/** A D that begins and ends at the bottom right: whoever walks along it never has to go back over it. */
export const ROUND_D: NonNullable<Parameters<typeof spell>[2]> = { D: [0.68, (p) => [arc(arc(p(), 0.24, 0.5, 0.44, 0.5, -52, -90).lineTo(0, 0).lineTo(0, 1).lineTo(0.24, 1) as T.Path, 0.24, 0.5, 0.44, 0.5, 90, -52)]] }

/** The everyday trains, cars, clouds and gulls would run right through a name on the land. Cars and gulls are known by their size. */
export function hush({ root }: Stagehand) { root.parent?.traverse((o) => { if (o.name.startsWith('vehicle') || (o.parent === root.parent && o.scale.x === 0.42)) away(root, o) }); root.parent?.children.forEach((o) => { if (o !== root && o.userData.live && (o.position.y > 5 || o.scale.x === 0.6)) away(root, o) }) }
/** How far a spot is from these points. Further than `cell` away does not count. */
export function reach(dots: P2[], cell = 0.8) {
  const grid = new Map<number, P2[]>(), key = (x: number, z: number) => Math.floor(x / cell) * 1000 + Math.floor(z / cell)
  for (const d of dots) { const k = key(...d), l = grid.get(k); if (l) l.push(d); else grid.set(k, [d]) }
  return (x: number, z: number) => { let far = cell; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const d of grid.get(key(x + a * cell, z + b * cell)) ?? []) far = Math.min(far, Math.hypot(d[0] - x, d[1] - z)); return far }
}

/** What a corner of the map belongs to. */
const GROUND = 0, TREE = 1, HOUSE = 2, OTHER = 3
/** Winter on the real county. The map has been melted into one mesh, so this finds the trees and houses in it again. Snow comes over the mountains in the north-west and reaches everything where x * 0.6 + z * 0.8 is below `front`: the ground, roofs, trees, and the lakes, which freeze. Trees and houses where `gone` gives a second go down into it then. `mark` is GLSL that may change `c` and `glow` of the ground at `w`. */
export function winter({ root, kit }: Stagehand, uniforms: Record<string, T.IUniform>, mark: string, gone: (x: number, z: number, house: boolean) => number) {
  const land = ground(), meshes = root.parent!.children.filter((o): o is T.Mesh => o instanceof T.Mesh && !(o instanceof T.InstancedMesh)), size = (m: T.Mesh) => m.geometry.attributes.position.count
  const map = meshes.filter((m) => m.material === paint).sort((a, b) => size(b) - size(a))[0], panes = meshes.filter((m) => m.material === kit.window || m.material === kit.windowOff), lakes = meshes.filter((m) => (m.material as T.Material).userData.water)
  // A new thing begins where the index never looks back again.
  const parts = (g: T.BufferGeometry) => { const ix = g.index!.array, n = ix.length, least = new Uint32Array(n + 1); least[n] = 4e9; for (let i = n - 1; i >= 0; i--) least[i] = Math.min(least[i + 1], ix[i]); const out: P2[] = []; let from = 0, top = 0; for (let i = 0; i < n; i += 3) { if (i && least[i] > top) { out.push([from, top]); from = least[i] } top = Math.max(top, ix[i], ix[i + 1], ix[i + 2]) } out.push([from, top]); return out }
  let tree = { x: 99, z: 99 }
  for (const m of [map, ...panes]) {
    const p = m.geometry.attributes.position, home = new Float32Array(p.count * 4)
    for (const [a, b] of parts(m.geometry)) {
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let v = a; v <= b; v++) { const x = p.getX(v), z = p.getZ(v); x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z) }
      const x = (x0 + x1) / 2, z = (z0 + z1) / 2, wide = Math.max(x1 - x0, z1 - z0); let of = [x, z, OTHER, -1]
      if (b - a === 2 && m === map && [a, a + 1, b].every((v) => Math.abs(p.getY(v) - land.floor(p.getX(v), p.getZ(v))) < 0.02)) of = [x, z, GROUND, -1]
      else if (wide < 0.8) { const h = land.homes.find((q) => Math.hypot(q.x - x, q.z - z) < 0.36); if (h) of = [h.x, h.z, HOUSE, gone(h.x, h.z, true)]; else if (b - a > 2 && m === map) { if (Math.hypot(tree.x - x, tree.z - z) > 0.13) tree = { x, z }; of = [tree.x, tree.z, TREE, gone(tree.x, tree.z, false)] } }
      for (let v = a; v <= b; v++) home.set(of, v * 4)
    }
    m.geometry.setAttribute('home', new T.BufferAttribute(home, 4))
  }
  const ours = { value: chart((x, z) => (land.own(x, z) ? 1 : 0)) }, u = { front: { value: -99 }, clock: { value: 0 }, ours, ...uniforms }
  const head = `uniform float front,clock;uniform sampler2D ours;${Object.entries(uniforms).map(([k, v]) => `uniform ${v.value instanceof T.Texture ? 'sampler2D' : 'float'} ${k};`).join('')}varying vec3 vW;varying vec4 vHome;float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}`
  const hook = (m: T.Material, body: string, id: string, has = true) => {
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, u)
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${has ? 'attribute vec4 home;' : 'const vec4 home=vec4(0.,0.,0.,-1.);'}uniform float clock;varying vec3 vW;varying vec4 vHome;`).replace('#include <begin_vertex>', '#include <begin_vertex>\nvHome=home;vW=(modelMatrix*vec4(position,1.)).xyz;if(home.w>=0.){float k=clamp((clock-home.w)/.6,0.,1.);transformed.y-=1.5*k*k;}')
      if (body) s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${head}`).replace('#include <color_fragment>', `#include <color_fragment>\nvec3 w=vW,c=diffuseColor.rgb,was=c,glow=vec3(0.);float kind=floor(vHome.z+.5),up=abs(normalize(cross(dFdx(vW),dFdy(vW))).y),n=nn(w.xz*1.1)*.6+nn(w.xz*4.3)*.4,there=smoothstep(0.,1.6,front-dot(w.xz,vec2(.6,.8))-2.4*n);{${body}}diffuseColor.rgb=c;`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=glow;')
    }
    m.customProgramCacheKey = () => `dalarna winter ${id}${has}`; return m
  }
  const WHITE = 'vec3 snow=mix(vec3(.55,.63,.77),vec3(.84,.89,.95),smoothstep(.45,.95,up))*(.95+.06*n);'
  const skin = hook(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.86 }), `${WHITE}
    if(kind==0.){snow*=mix(vec3(.74,.78,.83),vec3(1.),texture2D(ours,w.xz/40.+.5).r);c=mix(c,snow,there);${mark}}
    else if(kind==1.){bool leaf=was.g>was.r*1.15&&was.g>.35&&was.b<.3;c=mix(c,leaf?vec3(.52,.50,.54):max(was.r,was.b)>.3?snow:mix(was*.8,snow,smoothstep(.42,.6,nn(w.xz*9.+w.y*5.))*.85),there);}
    else if(kind==2.)c=mix(c,snow,there*smoothstep(.45,.6,up));
    else{c=mix(c,snow,there*.86*smoothstep(.5,.8,up));${mark}}`, 'skin')
  const ice = hook(new T.MeshStandardMaterial({ color: '#2f7fae', roughness: 0.5 }), `c=mix(c,mix(vec3(.50,.68,.82),vec3(.80,.89,.95),smoothstep(.35,.65,n)),there);${mark}`, 'ice', false), depth = hook(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }), '', 'depth')
  const swap = (m: T.Mesh, mine: T.Material, casts: boolean) => { let was = m.material; Object.defineProperty(m, 'material', { configurable: true, get: () => (root.visible ? mine : was), set: (v) => { was = v } }); if (casts) Object.defineProperty(m, 'customDepthMaterial', { configurable: true, get: () => (root.visible ? depth : undefined), set: () => {} }) }
  // What can move has only snow on top: the sights, and everybody in them.
  const top = hook(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.86 }), `${WHITE}c=mix(c,snow,there*.92*smoothstep(.72,.9,up));`, 'top', false), visit = (o: T.Object3D) => { if (o === root) return; if (o instanceof T.Mesh && !(o instanceof T.InstancedMesh) && o !== map && o.material === paint) swap(o, top, false); o.children.forEach(visit) }
  visit(root.parent!); swap(map, skin, true); lakes.forEach((m) => swap(m, ice, false))
  // Windows keep what day and night do to them, and only go down with their house.
  for (const m of panes) { const old = m.material as T.MeshStandardMaterial, mine = hook(old.clone(), '', `pane${panes.indexOf(m)}`) as T.MeshStandardMaterial; swap(m, mine, true); m.onBeforeRender = () => { mine.emissiveIntensity = old.emissiveIntensity; mine.emissive.copy(old.emissive); mine.color.copy(old.color) } }
  return u
}
/** A picture of the whole map for a shader: read it at `w.xz/40.+.5`. */
const chart = (value: (x: number, z: number) => number, wide = 400) => { const data = new Uint8Array(wide * wide); for (let j = 0; j < wide; j++) for (let i = 0; i < wide; i++) data[j * wide + i] = Math.round(255 * value(((i + 0.5) / wide - 0.5) * 40, ((j + 0.5) / wide - 0.5) * 40)); const t = new T.DataTexture(data, wide, wide, T.RedFormat); t.magFilter = t.minFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t }
