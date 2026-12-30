// What the celebrations in shows/ share: the name, the real ground, water and colour on it, a clear sea in front of the islands, and people who work.
import * as T from 'three'
import type { Kit, P2, PersonLook } from '@/engine/kit'
import type { Stagehand } from '@/engine/party'
import type { Stroke } from '@/engine/letters'
import { V, away, lerp, pace, pen } from '@/engine/stagecraft'

export const NAME = 'MØRE &\nROMSDAL', LINE = 'MØRE OG ROMSDAL'
const FINDS = ['puffin', 'xbow', 'chair', 'aasen', 'kettle', 'cave', 'atlantic', 'ona', 'smola', 'rodven', 'alps', 'vinnu']

/** Clouds, gulls, fishing boats and the coastal express would go right through a show out at sea. `more` takes sights away as well. */
export function clear({ root, target, doors }: Stagehand, ...more: string[]) {
  const stay = new Set<T.Object3D>([root, ...FINDS.filter((id) => !more.includes(id)).map(target), ...doors.map((d) => d.group)]), holds = (o: T.Object3D) => { let any = false; o.traverse((c) => { any ||= stay.has(c) }); return any }
  for (const o of target('ona').parent?.children ?? []) if (o.userData.live && !holds(o)) away(root, o, () => o.position.y > 1.5 || o.position.z > 5.5)
}

/** How high the real ground is at x, z (0 is the sea), from a map that only answers to latitude and longitude. */
export function footing({ locate }: Pick<Stagehand, 'locate'>) {
  const o = locate(62.5, 7), a = locate(63.5, 7).sub(o), b = locate(62.5, 8).sub(o), det = a.x * b.z - a.z * b.x
  return (x: number, z: number) => { const u = x - o.x, v = z - o.z; return locate(62.5 + (u * b.z - v * b.x) / det, 7 + (v * a.x - u * a.z) / det).y }
}
export type Floor = ReturnType<typeof footing>
/** Seen from the sea, a spot on a mountain hides one further back. For an `eye` in the sky this is where the ray to x, z of a flat map meets the real ground. So a name drawn over peaks and valleys can be read. `glsl` is the way back: the spot on the flat map for `at`. */
export function seen(floor: Floor, eye: T.Vector3) {
  const at = (x: number, z: number, y: number, out: T.Vector3) => { const k = y / eye.y; return out.set(lerp(x, eye.x, k), y, lerp(z, eye.z, k)) }
  return Object.assign((x: number, z: number, out = V()) => {
    let y = 2.7; while (y > 0) { at(x, z, y, out); if (floor(out.x, out.z) >= y) break; y -= 0.06 }
    if (y <= 0) return out.set(x, 0, z)
    let a = y, b = y + 0.06; for (let i = 0; i < 5; i++) { const m = (a + b) / 2; at(x, z, m, out); if (floor(out.x, out.z) < m) b = m; else a = m }
    return at(x, z, a, out)
  }, { glsl: `mix(at.xz,vec2(${eye.x.toFixed(3)},${eye.z.toFixed(3)}),-at.y/(${eye.y.toFixed(3)}-at.y))` })
}
/** Where the camera is in a shot that looks at `target` from `pitch` degrees up and `near`. */
export const eyeOf = ([x, y, z]: [number, number, number], pitch: number, near: number, turn = 0, far = 57) => { const p = (pitch * Math.PI) / 180, a = (turn * Math.PI) / 180, d = near * far; return V(x + Math.sin(a) * Math.cos(p) * d, y + Math.sin(p) * d, z + Math.cos(a) * Math.cos(p) * d) }

const NOISE = 'float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}'
type Uniforms = Record<string, { value: unknown }>
/** A coat of paint on the real ground itself: the same triangles once more, so nothing covers a mountain or floats over it. `paint` is GLSL that changes `vec4 c` (its colour, and alpha 0) and `float glow` (how much it shines by itself), and knows `vec3 at`, where it is. `where` leaves out ground that never changes. */
export function coat({ root, target }: Stagehand, uniforms: Uniforms, paint: string, where: (x: number, z: number) => boolean) {
  const g = new T.Group(); root.add(g)
  for (const o of [...(target('ona').parent?.children ?? [])]) {
    if (!(o instanceof T.Mesh) || o instanceof T.InstancedMesh || !o.geometry.attributes.color || !o.geometry.index) continue
    const { position: p } = o.geometry.attributes, ix = o.geometry.index, some: number[] = []
    for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i); if (where(p.getX(a), p.getZ(a))) some.push(a, ix.getX(i + 1), ix.getX(i + 2)) }
    if (!some.length) continue
    const again = new T.BufferGeometry(); for (const k of ['position', 'normal', 'color']) again.setAttribute(k, o.geometry.attributes[k]); again.setIndex(some)
    const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, transparent: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), names = Object.keys(uniforms)
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, uniforms)
      s.vertexShader = `varying vec3 at;\n${s.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\nat=position;')
      s.fragmentShader = `varying vec3 at;\n${names.map((n) => `uniform ${uniforms[n].value instanceof T.Texture ? 'sampler2D' : 'float'} ${n};`).join('')}\n${NOISE}\n${s.fragmentShader}`.replace('#include <color_fragment>', `#include <color_fragment>\nfloat glow=0.;{vec4 c=vec4(diffuseColor.rgb,0.);${paint}\nif(c.a<.01)discard;diffuseColor=c;}`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*glow;')
    }
    m.customProgramCacheKey = () => paint
    const mesh = new T.Mesh(again, m); mesh.userData.keep = mesh.userData.ghost = true; mesh.receiveShadow = true; mesh.frustumCulled = false; g.add(mesh)
  }
  return g
}
/** The strokes as a picture for a shader: r is how far it is to the nearest stroke and g how far along the pen that is, both in letters. `uv` is GLSL for where x, y (in letters) is in it. */
export function ink(strokes: Stroke[], starts: number[], wide: number, tall: number) {
  const edge = 0.3, W = wide + 2 * edge, H = tall + 2 * edge, dots = 90, w = Math.round(W * dots), h = Math.round(H * dots), far = new Float32Array(w * h).fill(9), len = new Float32Array(w * h), R = 0.24
  strokes.forEach((s, i) => { const n = Math.ceil(s.long / 0.012); for (let k = 0; k <= n; k++) { const p = s.at(k / n), x = (p.x + W / 2) * dots, y = (p.y + H / 2) * dots, r = R * dots; for (let v = Math.max(0, Math.ceil(y - r)); v <= Math.min(h - 1, y + r); v++) for (let u = Math.max(0, Math.ceil(x - r)); u <= Math.min(w - 1, x + r); u++) { const d = Math.hypot(u - x, v - y) / dots, q = v * w + u; if (d < far[q]) { far[q] = d; len[q] = starts[i] + (k / n) * s.long } } } })
  const data = new Uint16Array(w * h * 2); for (let i = 0; i < w * h; i++) { data[i * 2] = T.DataUtils.toHalfFloat(far[i]); data[i * 2 + 1] = T.DataUtils.toHalfFloat(len[i]) }
  const map = new T.DataTexture(data, w, h, T.RGFormat, T.HalfFloatType); map.minFilter = map.magFilter = T.LinearFilter; map.needsUpdate = true
  return { map, W, H, uv: (x: string, y: string) => `vec2((${x})/${W.toFixed(4)}+.5,(${y})/${H.toFixed(4)}+.5)` }
}

/** Running water: a ribbon with foam that runs along it. `line` is where it goes, `half` how wide it is there. `head` and `tail` are distances. */
export function river(parent: T.Object3D, line: T.Vector3[], half: (k: number) => number, tone: [string, string], time: { value: number }, across?: (i: number) => T.Vector3) {
  const pos: number[] = [], us: number[] = [], ds: number[] = [], ix: number[] = [], d = V(); let long = 0
  line.forEach((p, i) => {
    if (i) long += p.distanceTo(line[i - 1])
    if (across) d.copy(across(i)); else { d.subVectors(line[Math.min(line.length - 1, i + 1)], line[Math.max(0, i - 1)]); d.set(-d.z, 0, d.x).normalize() }
    for (const e of [-1, 1]) { const w = e * half(i / (line.length - 1)); pos.push(p.x + d.x * w, p.y + d.y * w, p.z + d.z * w); us.push(e); ds.push(long) }
    if (i) { const q = i * 2 - 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2) }
  })
  const u = { time, head: { value: 0 }, tail: { value: 0 }, deep: { value: new T.Color(tone[0]) }, light: { value: new T.Color(tone[1]) } }
  const m = new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('u', new T.Float32BufferAttribute(us, 1)).setAttribute('d', new T.Float32BufferAttribute(ds, 1)).setIndex(ix), new T.ShaderMaterial({
    transparent: true, side: T.DoubleSide, depthWrite: false, uniforms: u, vertexShader: 'attribute float u,d;varying float a,b;void main(){a=u;b=d;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying float a,b;uniform float time,head,tail;uniform vec3 deep,light;${NOISE}void main(){if(b>head||b<tail)discard;float n=ns(vec2(a*2.4+7.,b*2.2-time*6.)),q=ns(vec2(a*5.,b*5.-time*11.)),e=(1.-smoothstep(.62+.3*q,1.,abs(a)))*(1.-smoothstep(head-.25,head,b)*.3)*smoothstep(tail,tail+.6,b);if(e<.04)discard;gl_FragColor=vec4(mix(deep,light,clamp(smoothstep(.35,.7,n*.6+q*.5)+exp(-(head-b)*2.5),0.,1.)),e);}`,
  }))
  m.userData.keep = m.userData.ghost = true; m.frustumCulled = false; m.renderOrder = 2; parent.add(m)
  return { m, long, run(head: number, tail = 0) { m.visible = head > 0 && head > tail; u.head.value = head; u.tail.value = tail } }
}
/** The way by water from Geiranger to the open sea off Ålesund, through the real fjords. */
export const FJORD: P2[] = [[10.6, -15], [11.2, -15], [11.6, -14.4], [11.9, -13.8], [11.5, -13.3], [10.9, -13.1], [10.3, -12.8], [9.8, -12.2], [9.6, -11.6], [9.1, -11], [8.8, -10.4], [8.4, -9.8], [8.4, -8.6], [8.4, -7.4], [7.8, -6.8], [7.3, -6.2], [7.3, -5.6], [7.6, -5], [8.2, -4.4], [8.8, -3.8], [10, -3.6], [11.2, -3.4], [12.4, -3], [13.6, -2.9], [14.8, -2.4], [15.4, -1.8], [16, -1.2], [16.3, -0.6], [16.6, 0.3], [16.3, 1.2], [15.7, 1.9], [15.6, 3], [15.4, 4.2], [14.6, 5.6]]

/** Somebody at work, facing +z. A `skirt` hides the legs, a `scarf` the hair. */
export function worker(kit: Kit, p: T.Object3D, look: PersonLook & { skirt?: string; scarf?: string; apron?: string } = {}) {
  const w = kit.person(p, 0, 0, 0, look)
  if (look.skirt) kit.lathe(w.g, look.skirt, [[0, 0.02], [0.15, 0.02], [0.11, 0.17], [0, 0.22]], 0, 0, 0, 12)
  if (look.apron) kit.box(w.g, look.apron, 0.12, 0.2, 0.02, 0, 0.05, 0.125).rotation.x = -0.12
  if (look.scarf) { kit.ball(w.head, look.scarf, 0.098, 0, 0.078, -0.022, 0.092, 0.09); kit.cone(w.head, look.scarf, 0.05, 0.1, 0, -0.04, -0.09, 6).rotation.x = 0.7 }
  return w
}
/** A pen over some of the strokes that starts at `from` and is done at `to`, and when it passes a spot. */
export function writer(strokes: Stroke[], from: number, to: number, lift = 0.2) {
  const p = pen(strokes, lift), far = (t: number) => pace(t, from, to, 0.08) * p.long
  return { ...p, far, when(d: number) { let a = from, b = to; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; if (far(m) < d) a = m; else b = m } return (a + b) / 2 } }
}
/** Turns something that faces +z towards a spot. */
export const facing = (o: T.Object3D, x: number, z: number) => { o.rotation.y = Math.atan2(x - o.position.x, z - o.position.z) }
export { V }
